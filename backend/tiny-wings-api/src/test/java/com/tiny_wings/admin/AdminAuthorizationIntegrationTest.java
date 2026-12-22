package com.tiny_wings.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tiny_wings.user.User;
import com.tiny_wings.user.UserRepository;
import com.tiny_wings.user.UserRole;
import jakarta.servlet.http.Cookie;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(properties = {
        "app.admin.bootstrap.enabled=true",
        "app.admin.bootstrap.email=admin-ops@tinywings.test",
        "app.admin.bootstrap.password=AdminBootPass123!"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminAuthorizationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminAuditLogRepository auditLogRepository;

    @Test
    void enforcesStrictAdminParentRoleBoundariesAndAuditLogging() throws Exception {
        // 1. Public registration cannot create ADMIN accounts
        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Normal Parent",
                                "email", "parent-role-check@example.com",
                                "password", "ParentPass123!",
                                "role", "ADMIN"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.user.role").value("PARENT"))
                .andReturn();

        String parentToken = objectMapper.readTree(regRes.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        User createdParent = userRepository.findByEmailIgnoreCase("parent-role-check@example.com").orElseThrow();
        assertThat(createdParent.getRole()).isEqualTo(UserRole.PARENT);

        // 2. Unauthenticated request receives 401
        mockMvc.perform(get("/api/v1/admin/overview"))
                .andExpect(status().isUnauthorized());

        // 3. Normal PARENT receives 403 Forbidden on admin endpoints
        mockMvc.perform(get("/api/v1/admin/overview")
                        .header("Authorization", "Bearer " + parentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + parentToken))
                .andExpect(status().isForbidden());

        // 4. Provisioned ADMIN user logs in cleanly without needing a parents row
        MvcResult loginRes = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin-ops@tinywings.test",
                                "password", "AdminBootPass123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("ADMIN"))
                .andExpect(jsonPath("$.data.user.parentId").doesNotExist())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginRes.getResponse().getContentAsString());
        String adminToken = loginJson.path("data").path("accessToken").asText();
        Cookie refreshCookie = loginRes.getResponse().getCookie("tw_refresh_token");
        assertThat(refreshCookie).isNotNull();

        // 5. ADMIN refresh token and /auth/me work without parent profile
        mockMvc.perform(post("/api/v1/auth/refresh").cookie(refreshCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("ADMIN"));

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("ADMIN"))
                .andExpect(jsonPath("$.data.parentId").doesNotExist());

        // 6. ADMIN receives limited aggregate metrics only and audit trail works
        User adminUser = userRepository.findByEmailIgnoreCase("admin-ops@tinywings.test").orElseThrow();
        AdminAuditLog sampleLog = new AdminAuditLog();
        sampleLog.setAdminUserId(adminUser.getId());
        sampleLog.setAction("BOOTSTRAP_ADMIN");
        sampleLog.setEntityType("User");
        sampleLog.setEntityId(adminUser.getId());
        sampleLog.setSummary("Initial administrative audit check");
        auditLogRepository.save(sampleLog);

        mockMvc.perform(get("/api/v1/admin/overview")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalUsers").value(greaterThanOrEqualTo(2)))
                .andExpect(jsonPath("$.data.adminAccounts").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.totalCategories").value(greaterThanOrEqualTo(5)));

        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data[0].action").value("BOOTSTRAP_ADMIN"));

        // 7. ADMIN cannot automatically access private parent/baby PHI endpoints
        mockMvc.perform(get("/api/v1/babies")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
    }
}
