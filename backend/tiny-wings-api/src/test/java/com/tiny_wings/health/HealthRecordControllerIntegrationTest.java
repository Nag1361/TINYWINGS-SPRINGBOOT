package com.tiny_wings.health;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HealthRecordControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String registerParent(String fullName, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", fullName,
                                "email", email,
                                "password", "SecurePass1"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }

    private long createBaby(String token, String name, LocalDate dob) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/babies")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name,
                                "dateOfBirth", dob.toString()
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("id").asLong();
    }

    @Test
    void healthRecordsCrudFilteringValidationAndIsolationWork() throws Exception {
        String parentA = registerParent("Parent HR A", "hr.a@example.com");
        String parentB = registerParent("Parent HR B", "hr.b@example.com");

        LocalDate dob = LocalDate.now().minusMonths(3);
        long babyA = createBaby(parentA, "Baby HR A", dob);
        long babyA2 = createBaby(parentA, "Baby HR A2", dob);

        MvcResult createRes = mockMvc.perform(post("/api/v1/babies/" + babyA + "/health-records")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", "ALLERGY",
                                "title", "Mild dairy sensitivity",
                                "description", "Observed skin rash after formula",
                                "recordDate", dob.plusMonths(2).toString(),
                                "provider", "Dr. Nair",
                                "status", "ONGOING"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.category").value("ALLERGY"))
                .andReturn();
        long recordId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/babies/" + babyA + "/health-records")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", "MEDICATION",
                                "title", "Vitamin D3 Drops",
                                "recordDate", LocalDate.now().toString(),
                                "medicationName", "Cholecalciferol",
                                "clinicianInstructions", "Per pediatrician guidance",
                                "status", "ACTIVE"
                        ))))
                .andExpect(status().isCreated());

        // Filter by category and search
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/health-records")
                        .param("category", "MEDICATION")
                        .param("search", "vitamin")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Date validation (before DOB rejected)
        mockMvc.perform(post("/api/v1/babies/" + babyA + "/health-records")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", "SYMPTOMS",
                                "title", "Fever",
                                "recordDate", dob.minusDays(1).toString()
                        ))))
                .andExpect(status().isBadRequest());

        // Update
        mockMvc.perform(put("/api/v1/babies/" + babyA + "/health-records/" + recordId)
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", "ALLERGY",
                                "title", "Dairy sensitivity resolved",
                                "recordDate", dob.plusMonths(2).toString(),
                                "status", "RESOLVED"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"));

        // Mismatched babyId & cross-parent isolation
        mockMvc.perform(get("/api/v1/babies/" + babyA2 + "/health-records/" + recordId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/babies/" + babyA + "/health-records")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/babies/" + babyA + "/health-records/" + recordId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk());
    }
}
