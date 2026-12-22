package com.tiny_wings.baby;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BabyControllerIntegrationTest {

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
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.path("data").path("accessToken").asText();
    }

    @Test
    void crudPhotoAndStrictOwnershipIsolationWork() throws Exception {
        String parentAToken = registerParent("Parent One", "parent.one.baby@example.com");
        String parentBToken = registerParent("Parent Two", "parent.two.baby@example.com");

        LocalDate dob = LocalDate.now().minusMonths(6);
        MvcResult createResult = mockMvc.perform(post("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Anya",
                                "dateOfBirth", dob.toString(),
                                "sex", "FEMALE",
                                "birthWeightKg", 3.25,
                                "birthHeightCm", 50.5,
                                "bloodGroup", "O+",
                                "notes", "Healthy newborn"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value("Anya"))
                .andExpect(jsonPath("$.data.ageMonths").value(6))
                .andExpect(jsonPath("$.data.hasPhoto").value(false))
                .andReturn();

        long babyId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Parent A lists and gets baby
        mockMvc.perform(get("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].name").value("Anya"));

        // Parent B cannot see, read, update, or delete Parent A's baby
        mockMvc.perform(get("/api/v1/babies")
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));

        mockMvc.perform(get("/api/v1/babies/" + babyId)
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(put("/api/v1/babies/" + babyId)
                        .header("Authorization", "Bearer " + parentBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Tampered",
                                "dateOfBirth", dob.toString()
                        ))))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/babies/" + babyId)
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        // Parent A updates baby
        mockMvc.perform(put("/api/v1/babies/" + babyId)
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Anya Sharma",
                                "dateOfBirth", dob.toString(),
                                "sex", "FEMALE",
                                "birthWeightKg", 3.30,
                                "birthHeightCm", 51.0,
                                "bloodGroup", "O+",
                                "notes", "Updated checkup note"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Anya Sharma"));

        // Upload valid PNG photo
        java.awt.image.BufferedImage img = new java.awt.image.BufferedImage(1, 1, java.awt.image.BufferedImage.TYPE_INT_RGB);
        java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
        javax.imageio.ImageIO.write(img, "png", baos);
        byte[] pngBytes = baos.toByteArray();
        MockMultipartFile validPng = new MockMultipartFile("file", "baby.png", "image/png", pngBytes);
        mockMvc.perform(multipart("/api/v1/babies/" + babyId + "/photo")
                        .file(validPng)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hasPhoto").value(true))
                .andExpect(jsonPath("$.data.photoUrl").value("/api/v1/babies/" + babyId + "/photo"));

        // Fetch photo as Parent A vs Parent B
        mockMvc.perform(get("/api/v1/babies/" + babyId + "/photo")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(pngBytes));

        mockMvc.perform(get("/api/v1/babies/" + babyId + "/photo")
                        .header("Authorization", "Bearer " + parentBToken))
                .andExpect(status().isNotFound());

        // Reject spoofed file bytes
        MockMultipartFile spoofedPng = new MockMultipartFile("file", "fake.png", "image/png", "not-a-png".getBytes());
        mockMvc.perform(multipart("/api/v1/babies/" + babyId + "/photo")
                        .file(spoofedPng)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isBadRequest());

        // Attach a memory photograph and ensure deleting baby cleans up memory image files too
        MvcResult memRes = mockMvc.perform(post("/api/v1/babies/" + babyId + "/memories")
                        .header("Authorization", "Bearer " + parentAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Portrait Memory",
                                "memoryDate", dob.toString(),
                                "category", "FIRST_MOMENTS"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long memoryId = objectMapper.readTree(memRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();
        mockMvc.perform(multipart("/api/v1/babies/" + babyId + "/memories/" + memoryId + "/image")
                        .file(validPng)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk());

        // Delete baby portrait, then delete baby and verify memory photo + baby profile are removed
        mockMvc.perform(delete("/api/v1/babies/" + babyId + "/photo")
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hasPhoto").value(false));

        long filesBeforeDelete = java.nio.file.Files.walk(java.nio.file.Paths.get("./target/test-uploads"))
                .filter(java.nio.file.Files::isRegularFile)
                .count();
        org.assertj.core.api.Assertions.assertThat(filesBeforeDelete).isGreaterThanOrEqualTo(1L);

        mockMvc.perform(delete("/api/v1/babies/" + babyId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isOk());

        long filesAfterDelete = java.nio.file.Files.walk(java.nio.file.Paths.get("./target/test-uploads"))
                .filter(java.nio.file.Files::isRegularFile)
                .count();
        org.assertj.core.api.Assertions.assertThat(filesAfterDelete).isLessThan(filesBeforeDelete);

        mockMvc.perform(get("/api/v1/babies/" + babyId)
                        .header("Authorization", "Bearer " + parentAToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void rejectsInvalidBabyPayloads() throws Exception {
        String token = registerParent("Validator Parent", "validator.baby@example.com");

        mockMvc.perform(post("/api/v1/babies")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "",
                                "dateOfBirth", LocalDate.now().plusDays(3).toString(),
                                "birthWeightKg", 0.05
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }
}
