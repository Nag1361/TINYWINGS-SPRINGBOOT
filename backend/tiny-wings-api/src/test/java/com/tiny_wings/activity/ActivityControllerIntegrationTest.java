package com.tiny_wings.activity;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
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
class ActivityControllerIntegrationTest {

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
    void activityCrudConditionalValidationSummaryAndIsolationWork() throws Exception {
        String parentA = registerParent("Parent Act A", "act.a@example.com");
        String parentB = registerParent("Parent Act B", "act.b@example.com");

        // Use a completed day so all sample activities are in the past at any CI start time.
        LocalDate activityDay = LocalDate.now(ZoneOffset.UTC).minusDays(1);
        LocalDate dob = activityDay.minusMonths(2);
        long babyA = createBaby(parentA, "Baby Act A", dob);

        Instant now = activityDay.atTime(14, 0).toInstant(ZoneOffset.UTC);
        Instant sleepStart = now.minus(120, ChronoUnit.MINUTES);
        Instant sleepEnd = now.minus(30, ChronoUnit.MINUTES);

        // Sleep derives 90 minutes duration
        MvcResult sleepRes = mockMvc.perform(post("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "SLEEP",
                                "startTime", sleepStart.toString(),
                                "endTime", sleepEnd.toString(),
                                "notes", "Morning nap"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.durationMinutes").value(90))
                .andReturn();
        long sleepId = objectMapper.readTree(sleepRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Feeding with quantity & unit
        mockMvc.perform(post("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "FEEDING",
                                "startTime", now.minus(25, ChronoUnit.MINUTES).toString(),
                                "feedingQuantity", 120,
                                "feedingUnit", "ML",
                                "feedingType", "FORMULA"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.feedingQuantity").value(120));

        // Diaper
        mockMvc.perform(post("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "DIAPER",
                                "startTime", now.minus(10, ChronoUnit.MINUTES).toString(),
                                "diaperType", "WET"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.diaperType").value("WET"));

        // Filter by type
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/activities")
                        .param("type", "SLEEP")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Summary for the selected day in UTC (matching parent default timezone)
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/activities/summary")
                        .param("date", activityDay.toString())
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalActivities").value(3))
                .andExpect(jsonPath("$.data.totalSleepMinutes").value(90))
                .andExpect(jsonPath("$.data.feedingCount").value(1))
                .andExpect(jsonPath("$.data.diaperCount").value(1))
                .andExpect(jsonPath("$.data.weeklyBreakdown", hasSize(7)));

        // Invalid: end before start, missing diaper type, feeding quantity without unit
        mockMvc.perform(post("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "SLEEP",
                                "startTime", sleepEnd.toString(),
                                "endTime", sleepStart.toString()
                        ))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "DIAPER",
                                "startTime", now.minus(5, ChronoUnit.MINUTES).toString()
                        ))))
                .andExpect(status().isBadRequest());

        // Cross-parent isolation
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/activities")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());

        // Update & delete
        mockMvc.perform(put("/api/v1/babies/" + babyA + "/activities/" + sleepId)
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "activityType", "SLEEP",
                                "startTime", sleepStart.toString(),
                                "endTime", sleepEnd.plus(15, ChronoUnit.MINUTES).toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.durationMinutes").value(105));

        mockMvc.perform(delete("/api/v1/babies/" + babyA + "/activities/" + sleepId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk());
    }
}
