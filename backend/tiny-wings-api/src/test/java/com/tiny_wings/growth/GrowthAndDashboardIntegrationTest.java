package com.tiny_wings.growth;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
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
class GrowthAndDashboardIntegrationTest {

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
                                "password", "SecurePass1",
                                "relationshipToChild", "Mother"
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
                                "dateOfBirth", dob.toString(),
                                "sex", "FEMALE",
                                "birthWeightKg", 3.20,
                                "birthHeightCm", 50.00
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("id").asLong();
    }

    @Test
    void growthCrudSummaryFilteringDashboardAndOwnershipWork() throws Exception {
        String parentAToken = registerParent("Kavya Rao", "kavya.growth@example.com");
        String parentBToken = registerParent("Rohan Verma", "rohan.growth@example.com");

        LocalDate dob = LocalDate.now().minusMonths(4);
        long babyId = createBaby(parentAToken, "Ira", dob);

        LocalDate firstDate = dob.plusMonths(1);
        LocalDate secondDate = dob.plusMonths(2);
        LocalDate thirdDate = dob.plusMonths(3);

        // Create 3 growth records
        MvcResult firstRes = mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", firstDate.toString(),
                                "weightKg", 4.10,
                                "heightCm", 54.00,
                                "headCircumferenceCm", 37.20,
                                "notes", "1 month checkup"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.weightKg").value(4.10))
                .andReturn();
        long firstRecordId = objectMapper.readTree(firstRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", secondDate.toString(),
                                "weightKg", 5.00,
                                "heightCm", 57.50,
                                "headCircumferenceCm", 38.60,
                                "notes", "2 month checkup"
                        ))))
                .andExpect(status().isCreated());

        // Omit optional head circumference on 3rd record to verify fallback summary tracking
        MvcResult thirdRes = mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", thirdDate.toString(),
                                "weightKg", 5.85,
                                "heightCm", 60.20,
                                "notes", "3 month checkup"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long thirdRecordId = objectMapper.readTree(thirdRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // History and date-range filter
        mockMvc.perform(get("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(3)));

        mockMvc.perform(get("/api/v1/babies/" + babyId + "/growth")
                        .param("from", secondDate.toString())
                        .param("to", thirdDate.toString())
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)))
                .andExpect(jsonPath("$.data[0].measurementDate").value(secondDate.toString()));

        // Summary calculations
        mockMvc.perform(get("/api/v1/babies/" + babyId + "/growth/summary")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalRecords").value(3))
                .andExpect(jsonPath("$.data.latestWeightKg").value(5.85))
                .andExpect(jsonPath("$.data.latestHeightCm").value(60.20))
                .andExpect(jsonPath("$.data.latestHeadCircumferenceCm").value(38.60))
                .andExpect(jsonPath("$.data.weightChangeKg").value(0.85))
                .andExpect(jsonPath("$.data.heightChangeCm").value(2.70))
                .andExpect(jsonPath("$.data.headCircumferenceChangeCm").value(1.40))
                .andExpect(jsonPath("$.data.weightChangeSinceBirthKg").value(2.65))
                .andExpect(jsonPath("$.data.heightChangeSinceBirthCm").value(10.20));

        // Dashboard aggregated summary
        mockMvc.perform(get("/api/v1/dashboard/" + babyId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.parentName").value("Kavya Rao"))
                .andExpect(jsonPath("$.data.baby.name").value("Ira"))
                .andExpect(jsonPath("$.data.growthSummary.latestWeightKg").value(5.85))
                .andExpect(jsonPath("$.data.recentGrowthRecords", hasSize(3)))
                .andExpect(jsonPath("$.data.growthTrend", hasSize(3)))
                .andExpect(jsonPath("$.data.modules.growth.available").value(true))
                .andExpect(jsonPath("$.data.modules.vaccinations.available").value(true))
                .andExpect(jsonPath("$.data.modules.appointments.available").value(true));

        // Seed Phase 4 healthcare records and verify aggregated dashboard summaries
        mockMvc.perform(post("/api/v1/babies/" + babyId + "/vaccinations")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "DTaP",
                                "scheduledDate", LocalDate.now().plusDays(10).toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/vaccinations")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "HepB",
                                "scheduledDate", LocalDate.now().minusDays(2).toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/milestones")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Rolls over",
                                "category", "PHYSICAL",
                                "status", "ACHIEVED",
                                "achievedDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/activities")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "SLEEP",
                                "startTime", java.time.Instant.now().minusSeconds(3600).toString(),
                                "endTime", java.time.Instant.now().minusSeconds(600).toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/health-records")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", "CONSULTATION",
                                "title", "Routine checkup",
                                "recordDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/appointments")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "doctorName", "Dr. Nair",
                                "appointmentTime", java.time.Instant.now().plusSeconds(86400).toString(),
                                "reason", "Checkup"
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/dashboard/" + babyId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.vaccinationSummary.upcomingCount").value(1))
                .andExpect(jsonPath("$.data.vaccinationSummary.overdueCount").value(1))
                .andExpect(jsonPath("$.data.milestoneSummary.achievedCount").value(1))
                .andExpect(jsonPath("$.data.activitySummary.totalSleepMinutes").value(50))
                .andExpect(jsonPath("$.data.upcomingAppointments", hasSize(1)))
                .andExpect(jsonPath("$.data.recentHealthRecords", hasSize(1)));

        // Update 3rd record and verify dashboard updates
        mockMvc.perform(put("/api/v1/babies/" + babyId + "/growth/" + thirdRecordId)
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", thirdDate.toString(),
                                "weightKg", 6.00,
                                "heightCm", 60.50,
                                "headCircumferenceCm", 39.80,
                                "notes", "Corrected reading"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.weightKg").value(6.00));

        mockMvc.perform(get("/api/v1/dashboard/" + babyId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.growthSummary.latestWeightKg").value(6.00))
                .andExpect(jsonPath("$.data.growthSummary.latestHeadCircumferenceCm").value(39.80));

        // Cross-parent IDOR prevention
        mockMvc.perform(get("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", thirdDate.toString(),
                                "weightKg", 5.50,
                                "heightCm", 59.00
                        ))))
                .andExpect(status().isNotFound());

        mockMvc.perform(put("/api/v1/babies/" + babyId + "/growth/" + firstRecordId)
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", firstDate.toString(),
                                "weightKg", 4.50,
                                "heightCm", 55.00
                        ))))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/babies/" + babyId + "/growth/" + firstRecordId)
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/dashboard/" + babyId)
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        // Parent A deletes first record
        mockMvc.perform(delete("/api/v1/babies/" + babyId + "/growth/" + firstRecordId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)));
    }

    @Test
    void rejectsInvalidGrowthMeasurementsAndDateRanges() throws Exception {
        String token = registerParent("Growth Validator", "validator.growth@example.com");
        LocalDate dob = LocalDate.now().minusMonths(2);
        long babyId = createBaby(token, "Vihaan", dob);

        // Before baby DOB
        mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", dob.minusDays(2).toString(),
                                "weightKg", 3.50,
                                "heightCm", 50.00
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        // Future date & out-of-range metrics
        mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "measurementDate", LocalDate.now().plusDays(1).toString(),
                                "weightKg", 0.05,
                                "heightCm", 5.00
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        // Invalid filter date range (from > to)
        mockMvc.perform(get("/api/v1/babies/" + babyId + "/growth")
                        .param("from", LocalDate.now().toString())
                        .param("to", dob.toString())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }
}
