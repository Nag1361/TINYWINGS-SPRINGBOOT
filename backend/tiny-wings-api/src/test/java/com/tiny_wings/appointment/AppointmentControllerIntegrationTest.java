package com.tiny_wings.appointment;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.LocalDate;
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
class AppointmentControllerIntegrationTest {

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
    void appointmentCrudUpcomingRescheduleAndIsolationWork() throws Exception {
        String parentA = registerParent("Parent Appt A", "appt.a@example.com");
        String parentB = registerParent("Parent Appt B", "appt.b@example.com");

        LocalDate dob = LocalDate.now().minusMonths(2);
        long babyA = createBaby(parentA, "Baby Appt A", dob);
        long babyA2 = createBaby(parentA, "Baby Appt A2", dob);

        Instant futureTime = Instant.now().plus(5, ChronoUnit.DAYS).truncatedTo(ChronoUnit.SECONDS);

        MvcResult createRes = mockMvc.perform(post("/api/v1/babies/" + babyA + "/appointments")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "doctorName", "Dr. Priya Menon",
                                "specialty", "Pediatrics",
                                "clinicName", "Rainbow Children's Clinic",
                                "location", "Bengaluru",
                                "appointmentTime", futureTime.toString(),
                                "reason", "4-month wellness check"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("SCHEDULED"))
                .andReturn();
        long apptId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Upcoming
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/appointments/upcoming")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Rescheduling without new timestamp rejected
        mockMvc.perform(patch("/api/v1/babies/" + babyA + "/appointments/" + apptId + "/status")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "RESCHEDULED"))))
                .andExpect(status().isBadRequest());

        // Valid reschedule
        Instant rescheduledTime = futureTime.plus(2, ChronoUnit.DAYS);
        mockMvc.perform(patch("/api/v1/babies/" + babyA + "/appointments/" + apptId + "/status")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "RESCHEDULED",
                                "appointmentTime", rescheduledTime.toString()
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESCHEDULED"));

        // Update details
        mockMvc.perform(put("/api/v1/babies/" + babyA + "/appointments/" + apptId)
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "doctorName", "Dr. Priya Menon",
                                "specialty", "Pediatrics",
                                "appointmentTime", rescheduledTime.toString(),
                                "reason", "4-month wellness + vaccines",
                                "status", "COMPLETED"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Mismatched babyId & cross-parent isolation
        mockMvc.perform(get("/api/v1/babies/" + babyA2 + "/appointments/" + apptId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/babies/" + babyA + "/appointments")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/babies/" + babyA + "/appointments/" + apptId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk());
    }
}
