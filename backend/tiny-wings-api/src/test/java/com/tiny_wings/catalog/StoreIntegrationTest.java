package com.tiny_wings.catalog;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = {
        "app.admin.bootstrap.enabled=true",
        "app.admin.bootstrap.email=admin-ops@tinywings.test",
        "app.admin.bootstrap.password=AdminBootPass123!"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class StoreIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    private static final String STORE = "/api/v1/store";
    private static final String CATALOG = "/api/v1/admin/catalog";
    private static final String PRODUCT = "/products/blue-folding-bib";

    private String account(String email) throws Exception {
        boolean admin = email.startsWith("admin-");
        ObjectNode data = mapper.createObjectNode().put("email", email)
                .put("password", admin ? "AdminBootPass123!" : "ParentPass123!");
        if (!admin) data.put("fullName", "Sample Parent");
        String response = mvc.perform(post("/api/v1/auth/" + (admin ? "login" : "register"))
                .contentType("application/json").content(data.toString()))
                .andExpect(status().is2xxSuccessful()).andReturn().getResponse().getContentAsString();
        return "Bearer " + mapper.readTree(response).at("/data/accessToken").asText();
    }

    private ObjectNode product(String parent) throws Exception {
        String response = mvc.perform(get(STORE + PRODUCT).header("Authorization", parent))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return (ObjectNode) mapper.readTree(response).path("data");
    }

    @Test
    void catalogAndSavedProductsRespectOwnership() throws Exception {
        String one = account("one@tinywings.test");
        String two = account("two@tinywings.test");
        mvc.perform(get(STORE + "/products")).andExpect(status().isUnauthorized());
        mvc.perform(get(CATALOG + "/products").header("Authorization", one)).andExpect(status().isForbidden());
        mvc.perform(get(STORE + "/products").param("q","foldable").param("retailer","FIRSTCRY")
                .header("Authorization", one)).andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].slug").value("blue-folding-bib"));
        mvc.perform(get(STORE + "/products/first-library-books").header("Authorization", one))
                .andExpect(status().isNotFound());
        long id = product(one).get("id").asLong();
        String list = STORE + "/wishlist";
        mvc.perform(post(list).header("Authorization", one).contentType("application/json")
                .content(mapper.createObjectNode().put("productId",id).toString())).andExpect(status().isCreated());
        mvc.perform(get("/api/v1/settings/export-data").header("Authorization", one))
                .andExpect(jsonPath("$.data.wishlist[0].productId").value(id));
        mvc.perform(get("/api/v1/settings/export-data").header("Authorization", two))
                .andExpect(jsonPath("$.data.wishlist").isEmpty());
        mvc.perform(get(list).header("Authorization", two)).andExpect(jsonPath("$.data").isEmpty());
        mvc.perform(delete(list + "/" + id).header("Authorization", two)).andExpect(status().isNotFound());
        mvc.perform(get(list).header("Authorization", one)).andExpect(jsonPath("$.data[0].productId").value(id));
        mvc.perform(delete(list + "/" + id).header("Authorization", one)).andExpect(status().isOk());
        mvc.perform(get(list).header("Authorization", one)).andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    void adminCanArchiveAndRestoreProductsOnlyOnSelectedRetailer() throws Exception {
        String parent = account("catalog-reader@tinywings.test");
        String admin = account("admin-ops@tinywings.test");
        mvc.perform(get(STORE + "/products").header("Authorization", admin)).andExpect(status().isForbidden());
        mvc.perform(get(CATALOG + "/products").header("Authorization", admin)).andExpect(status().isOk());
        ObjectNode p = product(parent);
        String path = CATALOG + "/products/" + p.get("id").asLong();
        String url = p.get("externalUrl").asText();
        p.remove(java.util.List.of("id","categorySlug","categoryName","retailerCode","retailerName","retailerDisclosure","updatedAt"));
        mvc.perform(put(path).header("Authorization", admin).contentType("application/json")
                .content(p.put("externalUrl","https://example.org/sample/12/product-detail").toString()))
                .andExpect(status().isBadRequest());
        mvc.perform(put(path).header("Authorization", admin).contentType("application/json")
                .content(p.put("externalUrl",url).put("active",false).toString())).andExpect(status().isOk());
        mvc.perform(get(STORE + PRODUCT).header("Authorization", parent)).andExpect(status().isNotFound());
        mvc.perform(put(path).header("Authorization", admin).contentType("application/json")
                .content(p.put("active",true).toString())).andExpect(status().isOk());
        product(parent);
    }
}
