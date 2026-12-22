package com.tiny_wings.settings;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.Map;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SettingsControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private byte[] createSamplePngBytes() throws Exception {
        BufferedImage img = new BufferedImage(8, 8, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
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

    @Test
    void preferencesExportAndAccountDeletionWorkSafelyAndPreserveOtherAccounts() throws Exception {
        String parentAToken = registerParent("Rhea Parent", "rhea-settings@example.com");
        String parentBToken = registerParent("Other Parent", "other-settings@example.com");

        // Parent B creates a baby that must never appear in Parent A's export or be deleted
        mockMvc.perform(post("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "OtherParentBaby",
                                "dateOfBirth", LocalDate.now().minusMonths(4).toString()
                        ))))
                .andExpect(status().isCreated());

        // Parent A creates a baby, growth measurement, and memory with image
        MvcResult babyRes = mockMvc.perform(post("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Aarav",
                                "dateOfBirth", LocalDate.now().minusMonths(5).toString()
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long babyId = objectMapper.readTree(babyRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/babies/" + babyId + "/growth")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "weightKg", 6.8,
                                "heightCm", 64.5,
                                "measurementDate", LocalDate.now().toString()
                        ))))
                .andExpect(status().isCreated());

        MvcResult memoryRes = mockMvc.perform(post("/api/v1/babies/" + babyId + "/memories")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "First Laugh",
                                "memoryDate", LocalDate.now().toString(),
                                "category", "FIRST_MOMENTS"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long memoryId = objectMapper.readTree(memoryRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        MockMultipartFile imageFile = new MockMultipartFile(
                "file", "smile.png", "image/png", createSamplePngBytes()
        );
        mockMvc.perform(multipart("/api/v1/babies/" + babyId + "/memories/" + memoryId + "/image")
                        .file(imageFile)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk());

        // Preferences GET & PUT
        mockMvc.perform(get("/api/v1/settings/preferences")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.preferredUnits").value("METRIC"))
                .andExpect(jsonPath("$.data.aiConsentGiven").value(false));

        mockMvc.perform(put("/api/v1/settings/preferences")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "preferredUnits", "IMPERIAL",
                                "timezone", "Asia/Kolkata",
                                "aiConsentGiven", true,
                                "vaccinationRemindersEnabled", false,
                                "reminderLeadDays", 5
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.preferredUnits").value("IMPERIAL"))
                .andExpect(jsonPath("$.data.timezone").value("Asia/Kolkata"))
                .andExpect(jsonPath("$.data.aiConsentGiven").value(true))
                .andExpect(jsonPath("$.data.vaccinationRemindersEnabled").value(false))
                .andExpect(jsonPath("$.data.reminderLeadDays").value(5));

        // Invalid timezone rejected cleanly
        mockMvc.perform(put("/api/v1/settings/preferences")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "timezone", "Mars/Olympus_Mons"
                        ))))
                .andExpect(status().isBadRequest());

        // Export data strictly scoped to Parent A and omits sensitive hashes/paths
        mockMvc.perform(get("/api/v1/settings/export-data")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.profile.email").value("rhea-settings@example.com"))
                .andExpect(jsonPath("$.data.babies", hasSize(1)))
                .andExpect(jsonPath("$.data.babies[0].baby.name").value("Aarav"))
                .andExpect(jsonPath("$.data.babies[0].growthRecords", hasSize(1)))
                .andExpect(jsonPath("$.data.babies[0].memories", hasSize(1)))
                .andExpect(content().string(not(containsString("OtherParentBaby"))))
                .andExpect(content().string(not(containsString("passwordHash"))));

        // Wrong confirmation rejected
        mockMvc.perform(delete("/api/v1/settings/account")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "currentPassword", "SecurePass1",
                                "confirmation", "delete it"
                        ))))
                .andExpect(status().isBadRequest());

        // Wrong password rejected
        mockMvc.perform(delete("/api/v1/settings/account")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "currentPassword", "WrongPass9",
                                "confirmation", "DELETE MY ACCOUNT"
                        ))))
                .andExpect(status().isBadRequest());

        // Valid deletion succeeds and revokes/removes user
        mockMvc.perform(delete("/api/v1/settings/account")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "currentPassword", "SecurePass1",
                                "confirmation", "DELETE MY ACCOUNT"
                        ))))
                .andExpect(status().isOk());

        // Login with deleted credentials now fails
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "rhea-settings@example.com",
                                "password", "SecurePass1"
                        ))))
                .andExpect(status().isUnauthorized());

        // Parent B remains untouched
        mockMvc.perform(get("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].name").value("OtherParentBaby"));
    }
}
