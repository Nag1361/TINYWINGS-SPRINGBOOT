package com.tiny_wings.vaccination;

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
class VaccinationControllerIntegrationTest {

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
    void vaccinationCrudOverdueDerivationStatusSummaryAndIsolationWork() throws Exception {
        String parentAToken = registerParent("Parent Vax A", "vax.a@example.com");
        String parentBToken = registerParent("Parent Vax B", "vax.b@example.com");

        LocalDate dob = LocalDate.now().minusMonths(4);
        long babyA1 = createBaby(parentAToken, "Baby A1", dob);
        long babyA2 = createBaby(parentAToken, "Baby A2", dob);

        // 1. Past-due uncompleted scheduled dose automatically derives OVERDUE
        MvcResult overdueRes = mockMvc.perform(post("/api/v1/babies/" + babyA1 + "/vaccinations")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "DTaP",
                                "doseLabel", "Dose 1",
                                "scheduledDate", LocalDate.now().minusDays(5).toString(),
                                "provider", "City Pediatrics",
                                "notes", "Parent-entered schedule"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("OVERDUE"))
                .andReturn();
        long overdueId = objectMapper.readTree(overdueRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 2. Future dose stays SCHEDULED
        MvcResult upcomingRes = mockMvc.perform(post("/api/v1/babies/" + babyA1 + "/vaccinations")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "Rotavirus",
                                "doseLabel", "Dose 2",
                                "scheduledDate", LocalDate.now().plusDays(14).toString(),
                                "provider", "City Pediatrics"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("SCHEDULED"))
                .andReturn();
        long upcomingId = objectMapper.readTree(upcomingRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Filter & search
        mockMvc.perform(get("/api/v1/babies/" + babyA1 + "/vaccinations")
                        .param("status", "OVERDUE")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].vaccineName").value("DTaP"));

        mockMvc.perform(get("/api/v1/babies/" + babyA1 + "/vaccinations")
                        .param("search", "rota")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Summary counts
        mockMvc.perform(get("/api/v1/babies/" + babyA1 + "/vaccinations/summary")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalCount").value(2))
                .andExpect(jsonPath("$.data.overdueCount").value(1))
                .andExpect(jsonPath("$.data.scheduledCount").value(1))
                .andExpect(jsonPath("$.data.completedCount").value(0));

        // Mark overdue dose COMPLETED via PATCH /status
        mockMvc.perform(patch("/api/v1/babies/" + babyA1 + "/vaccinations/" + overdueId + "/status")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "COMPLETED",
                                "administrationDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"))
                .andExpect(jsonPath("$.data.administrationDate").value(LocalDate.now().toString()));

        // Update upcoming dose
        mockMvc.perform(put("/api/v1/babies/" + babyA1 + "/vaccinations/" + upcomingId)
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "Rotavirus Oral",
                                "doseLabel", "Dose 2",
                                "scheduledDate", LocalDate.now().plusDays(20).toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.vaccineName").value("Rotavirus Oral"));

        // Mismatched babyId & recordId rejected
        mockMvc.perform(get("/api/v1/babies/" + babyA2 + "/vaccinations/" + overdueId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isNotFound());

        // Cross-parent IDOR prevented
        mockMvc.perform(get("/api/v1/babies/" + babyA1 + "/vaccinations")
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(patch("/api/v1/babies/" + babyA1 + "/vaccinations/" + upcomingId + "/status")
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CANCELLED"))))
                .andExpect(status().isNotFound());

        // Delete
        mockMvc.perform(delete("/api/v1/babies/" + babyA1 + "/vaccinations/" + upcomingId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk());
    }

    @Test
    void rejectsInvalidVaccinationInputs() throws Exception {
        String token = registerParent("Vax Validator", "vax.val@example.com");
        LocalDate dob = LocalDate.now().minusMonths(1);
        long babyId = createBaby(token, "Vax Baby", dob);

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/vaccinations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "HepB",
                                "scheduledDate", dob.minusDays(2).toString()
                        ))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/vaccinations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "vaccineName", "HepB",
                                "scheduledDate", LocalDate.now().plusDays(10).toString(),
                                "status", "OVERDUE"
                        ))))
                .andExpect(status().isBadRequest());
    }
}
