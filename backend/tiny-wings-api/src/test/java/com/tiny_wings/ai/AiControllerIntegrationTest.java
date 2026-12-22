package com.tiny_wings.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tiny_wings.ai.AiProvider.AiPromptRequest;
import com.tiny_wings.catalog.CuratedProduct;
import com.tiny_wings.catalog.CuratedProductRepository;
import com.tiny_wings.catalog.ProductCategory;
import com.tiny_wings.catalog.ProductCategoryRepository;
import com.tiny_wings.catalog.Retailer;
import com.tiny_wings.catalog.RetailerRepository;
import com.tiny_wings.common.exception.ServiceUnavailableException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(properties = {
        "app.ai.enabled=true",
        "app.ai.api-key=test-only-dummy-key",
        "app.ai.model=test-only-dummy-model",
        "app.ai.rate-limit-per-minute=5",
        "app.ai.max-message-length=200"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AiRateLimiter aiRateLimiter;

    @Autowired
    private AiMetricsService aiMetricsService;

    @Autowired
    private ProductCategoryRepository categoryRepository;

    @Autowired
    private RetailerRepository retailerRepository;

    @Autowired
    private CuratedProductRepository productRepository;

    @MockitoBean
    private AiProvider aiProvider;

    @BeforeEach
    void setUp() {
        reset(aiProvider);
        aiRateLimiter.clearAll();
        aiMetricsService.reset();
    }

    private String registerParent(String fullName, String email) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", fullName,
                                "email", email,
                                "password", "SecurePass1"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }

    private void ensurePublishedCatalogBottle() {
        if (productRepository.existsBySlugIgnoreCase("phase11-soft-feeding-bottle")) {
            return;
        }
        ProductCategory cat = categoryRepository.findAll().stream().findFirst().orElseGet(() -> {
            ProductCategory c = new ProductCategory();
            c.setSlug("phase11-feeding");
            c.setName("Feeding");
            c.setAgeStageTag("infant");
            c.setDisplayOrder(1);
            c.setActive(true);
            return categoryRepository.save(c);
        });
        Retailer ret = retailerRepository.findAll().stream().findFirst().orElseGet(() -> {
            Retailer r = new Retailer();
            r.setCode("phase11ret");
            r.setName("Verified Baby Shop");
            r.setAllowedDomains("example.com");
            r.setAffiliateDisclosure("Affiliate link disclosure.");
            r.setEnabled(true);
            return retailerRepository.save(r);
        });
        CuratedProduct p = new CuratedProduct();
        p.setCategory(cat);
        p.setRetailer(ret);
        p.setSlug("phase11-soft-feeding-bottle");
        p.setTitle("Soft Silicone Feeding Bottle");
        p.setBrandName("TinyCare");
        p.setAgeStageTag("infant");
        p.setSummary("BPA-free silicone feeding bottle designed for gentle infant feeding.");
        p.setEditorialBadge("Editor Pick");
        p.setExternalUrl("https://example.com/bottle");
        p.setAffiliateTagged(true);
        p.setFeatured(true);
        p.setActive(true);
        productRepository.save(p);
    }

    @Test
    void unauthenticatedRequestsAreRejected() throws Exception {
        mockMvc.perform(get("/api/v1/ai/status"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/ai/conversations"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void configuredAssistantHandlesPrivacyConsentLanguageCatalogUrgentFlagsOwnershipAndRateLimits() throws Exception {
        ensurePublishedCatalogBottle();

        String parentAToken = registerParent("Maya Parent", "maya-ai@example.com");
        String parentBToken = registerParent("Sam Parent", "sam-ai@example.com");

        // Parent cannot access admin AI stats
        mockMvc.perform(get("/api/v1/admin/ai-stats")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isForbidden());

        // Create a baby with identifiable data to verify zero PII leaks into prompts
        MvcResult babyRes = mockMvc.perform(post("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Confidential Baby Leo",
                                "dateOfBirth", LocalDate.now().minusMonths(6).toString()
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long babyId = objectMapper.readTree(babyRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Add a growth record for minimal non-identifying context check
        mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", LocalDate.now().minusDays(2).toString(),
                                "weightKg", new BigDecimal("7.40"),
                                "heightCm", new BigDecimal("66.50")
                        ))))
                .andExpect(status().isCreated());

        // Status reports configured=true, supported languages, and does not leak key or model
        mockMvc.perform(get("/api/v1/ai/status")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.configured").value(true))
                .andExpect(jsonPath("$.data.aiConsentGiven").value(false))
                .andExpect(jsonPath("$.data.maxMessageLength").value(200))
                .andExpect(jsonPath("$.data.supportedLanguages", hasSize(3)))
                .andExpect(content().string(not(containsString("test-only-dummy-key"))));

        // Cannot opt into baby context while aiConsentGiven=false
        mockMvc.perform(post("/api/v1/ai/conversations")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("includeBabyContext", true))))
                .andExpect(status().isBadRequest());

        // Enable AI consent on parent profile
        mockMvc.perform(put("/api/v1/parents/profile")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Maya Parent",
                                "aiConsentGiven", true
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.aiConsentGiven").value(true));

        // Enable consent on parent B too so we can test cross-parent babyId rejection
        mockMvc.perform(put("/api/v1/parents/profile")
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Sam Parent",
                                "aiConsentGiven", true
                        ))))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/ai/conversations")
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "includeBabyContext", true,
                                "selectedBabyId", babyId
                        ))))
                .andExpect(status().isNotFound());

        // Create conversation with baby-scoped context and Telugu language
        MvcResult convRes = mockMvc.perform(post("/api/v1/ai/conversations")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "includeBabyContext", true,
                                "preferredLanguage", "te",
                                "selectedBabyId", babyId
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.includeBabyContext").value(true))
                .andExpect(jsonPath("$.data.preferredLanguage").value("te"))
                .andExpect(jsonPath("$.data.selectedBabyId").value(babyId))
                .andReturn();
        long convId = objectMapper.readTree(convRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        when(aiProvider.generateReply(any())).thenReturn("General educational guidance on infant growth.");

        // 1st message: growth explanation with minimal non-identifying numbers
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "Can you explain my baby weight growth?"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assistantMessage.urgentNotice").value(false));

        ArgumentCaptor<AiPromptRequest> captor = ArgumentCaptor.forClass(AiPromptRequest.class);
        verify(aiProvider).generateReply(captor.capture());
        String sentSystemPrompt = captor.getValue().systemInstruction();
        assertThat(sentSystemPrompt).contains("6 months (infant)");
        assertThat(sentSystemPrompt).contains("7.40 kg");
        assertThat(sentSystemPrompt).contains("Telugu");
        assertThat(sentSystemPrompt).doesNotContain("Confidential Baby Leo");
        assertThat(sentSystemPrompt).contains("Never diagnose");
        assertThat(sentSystemPrompt).contains("untrusted input data");

        // 2nd message: store product recommendation for feeding bottle
        when(aiProvider.generateReply(any())).thenReturn("Here is a helpful feeding option from Wings Store.");
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "Can you recommend a feeding bottle from store?",
                                "preferredLanguage", "en"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assistantMessage.recommendedProducts[0].title")
                        .value("Soft Silicone Feeding Bottle"))
                .andExpect(jsonPath("$.data.assistantMessage.recommendedProducts[0].externalUrl")
                        .value("https://example.com/bottle"));

        // 3rd message: urgent red flag suppresses commercial product recommendations
        when(aiProvider.generateReply(any())).thenReturn("Seek immediate emergency pediatric evaluation.");
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "My baby is having trouble breathing, what bottle should I buy?"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assistantMessage.urgentNotice").value(true))
                .andExpect(jsonPath("$.data.assistantMessage.recommendedProducts", hasSize(0)));

        // 4th message: provider timeout/failure maps cleanly to 503
        when(aiProvider.generateReply(any()))
                .thenThrow(new ServiceUnavailableException("Wings Assistant timed out while waiting for a response."));
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "Are oat cereals okay to try?"
                        ))))
                .andExpect(status().isServiceUnavailable());

        // 5th message: Hindi request succeeds
        doReturn("सामान्य जानकारी के लिए अपने बाल रोग विशेषज्ञ से सलाह लें।").when(aiProvider).generateReply(any());
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "Tips for tummy time?",
                                "preferredLanguage", "hi"
                        ))))
                .andExpect(status().isOk());

        // 6th message exceeds per-minute rate limit of 5
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "Another question quickly"
                        ))))
                .andExpect(status().isTooManyRequests());

        // Verify non-PHI metrics counters
        AiMetricsService.AiOperationalStats stats = aiMetricsService.snapshot(new AiProperties());
        assertThat(stats.totalRequests()).isEqualTo(5);
        assertThat(stats.successfulRequests()).isEqualTo(4);
        assertThat(stats.providerFailures()).isEqualTo(1);
        assertThat(stats.rateLimitEvents()).isEqualTo(1);
        assertThat(stats.urgentNoticesCount()).isEqualTo(1);

        // Message length and blank validation
        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("message", "   "))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/ai/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("message", "a".repeat(205)))))
                .andExpect(status().isBadRequest());

        // Cross-parent isolation
        mockMvc.perform(get("/api/v1/ai/conversations/" + convId)
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/ai/conversations/" + convId)
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        // Conversation detail & list for owner (4 successful exchanges = 8 messages)
        mockMvc.perform(get("/api/v1/ai/conversations")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].messageCount").value(8));

        mockMvc.perform(get("/api/v1/ai/conversations/" + convId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.messages", hasSize(8)));

        // Owner deletes conversation
        mockMvc.perform(delete("/api/v1/ai/conversations/" + convId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/ai/conversations/" + convId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isNotFound());

        verify(aiProvider, atLeastOnce()).generateReply(any());
    }
}
