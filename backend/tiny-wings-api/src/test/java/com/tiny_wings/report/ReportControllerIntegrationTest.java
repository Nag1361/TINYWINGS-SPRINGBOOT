package com.tiny_wings.report;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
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
class ReportControllerIntegrationTest {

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
    void reportsAggregationDateFilteringCsvEscapingAndIsolationWork() throws Exception {
        String parentA = registerParent("Parent Rep A", "rep.a@example.com");
        String parentB = registerParent("Parent Rep B", "rep.b@example.com");

        LocalDate dob = LocalDate.now().minusMonths(4);
        long babyA = createBaby(parentA, "Ira", dob);

        // Empty comprehensive report works cleanly
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/reports/comprehensive")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.overview.growthRecordsInRange").value(0));

        // Seed growth with formula-injection-like note to test CSV escaping
        mockMvc.perform(post("/api/v1/babies/" + babyA + "/growth")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", LocalDate.now().minusDays(2).toString(),
                                "weightKg", 6.10,
                                "heightCm", 61.0,
                                "notes", "=CMD('calc')"
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyA + "/vaccinations")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "DTaP",
                                "scheduledDate", LocalDate.now().toString(),
                                "status", "COMPLETED",
                                "administrationDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "SLEEP",
                                "startTime", Instant.now().minusSeconds(3600).toString(),
                                "endTime", Instant.now().minusSeconds(600).toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/babies/" + babyA + "/reports/overview")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.growthRecordsInRange").value(1))
                .andExpect(jsonPath("$.data.vaccinationsCompleted").value(1))
                .andExpect(jsonPath("$.data.activitiesInRange").value(1));

        // Date-range filtering excludes out-of-range growth record
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/reports/growth")
                        .param("from", LocalDate.now().toString())
                        .param("to", LocalDate.now().toString())
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.records", hasSize(0)));

        // CSV export neutralizes formula injection
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/reports/export/csv")
                        .param("type", "growth")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("\"'=CMD('calc')\"")));

        // Cross-parent report & export blocked
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/reports/comprehensive")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/babies/" + babyA + "/reports/export/csv")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());
    }
}
