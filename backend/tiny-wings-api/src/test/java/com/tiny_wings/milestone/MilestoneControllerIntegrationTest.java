package com.tiny_wings.milestone;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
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
class MilestoneControllerIntegrationTest {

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
    void milestoneCrudStatusTransitionsSummaryAndIsolationWork() throws Exception {
        String parentA = registerParent("Parent MS A", "ms.a@example.com");
        String parentB = registerParent("Parent MS B", "ms.b@example.com");

        LocalDate dob = LocalDate.now().minusMonths(5);
        long babyA = createBaby(parentA, "Baby MS A", dob);
        long babyA2 = createBaby(parentA, "Baby MS A2", dob);

        MvcResult createRes = mockMvc.perform(post("/api/v1/babies/" + babyA + "/milestones")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Rolls from tummy to back",
                                "category", "PHYSICAL",
                                "description", "During tummy time",
                                "targetDate", LocalDate.now().plusWeeks(2).toString(),
                                "status", "IN_PROGRESS"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"))
                .andReturn();
        long milestoneId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/babies/" + babyA + "/milestones")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "First social smile",
                                "category", "SOCIAL_EMOTIONAL",
                                "status", "ACHIEVED",
                                "achievedDate", dob.plusMonths(2).toString()
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("ACHIEVED"));

        // Category filtering
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/milestones")
                        .param("category", "PHYSICAL")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Mark physical milestone as ACHIEVED
        mockMvc.perform(patch("/api/v1/babies/" + babyA + "/milestones/" + milestoneId + "/status")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "ACHIEVED",
                                "achievedDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACHIEVED"));

        // Summary
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/milestones/summary")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalCount").value(2))
                .andExpect(jsonPath("$.data.achievedCount").value(2))
                .andExpect(jsonPath("$.data.recentAchieved", hasSize(2)));

        // Update & delete
        mockMvc.perform(put("/api/v1/babies/" + babyA + "/milestones/" + milestoneId)
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Rolls both ways",
                                "category", "PHYSICAL",
                                "status", "ACHIEVED",
                                "achievedDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Rolls both ways"));

        // Mismatched babyId & cross-parent isolation
        mockMvc.perform(get("/api/v1/babies/" + babyA2 + "/milestones/" + milestoneId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/babies/" + babyA + "/milestones")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/babies/" + babyA + "/milestones/" + milestoneId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk());
    }
}
