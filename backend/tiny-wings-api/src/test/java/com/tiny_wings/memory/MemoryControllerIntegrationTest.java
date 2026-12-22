package com.tiny_wings.memory;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertFalse;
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
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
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
class MemoryControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MemoryRepository memoryRepository;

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

    private byte[] createSamplePng() throws Exception {
        BufferedImage img = new BufferedImage(8, 8, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", baos);
        return baos.toByteArray();
    }

    @Test
    void memoryCrudImageValidationOwnershipAndCleanupWork() throws Exception {
        String parentA = registerParent("Parent Mem A", "mem.a@example.com");
        String parentB = registerParent("Parent Mem B", "mem.b@example.com");

        LocalDate dob = LocalDate.now().minusMonths(4);
        long babyA = createBaby(parentA, "Baby Mem A", dob);

        MvcResult createRes = mockMvc.perform(post("/api/v1/babies/" + babyA + "/memories")
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "First giggle",
                                "description", "Laughed at peekaboo",
                                "memoryDate", dob.plusMonths(3).toString(),
                                "category", "FIRST_MOMENTS"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("First giggle"))
                .andExpect(jsonPath("$.data.hasImage").value(false))
                .andReturn();
        long memoryId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Update memory
        mockMvc.perform(put("/api/v1/babies/" + babyA + "/memories/" + memoryId)
                        .header("Authorization", "Bearer " + parentA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "First loud giggle",
                                "description", "Laughed with grandma",
                                "memoryDate", dob.plusMonths(3).toString(),
                                "category", "FAMILY_MOMENTS"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.category").value("FAMILY_MOMENTS"));

        // Category filter
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/memories")
                        .param("category", "FAMILY_MOMENTS")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Upload valid PNG
        byte[] pngBytes = createSamplePng();
        MockMultipartFile validPng = new MockMultipartFile("file", "giggle.png", "image/png", pngBytes);
        mockMvc.perform(multipart("/api/v1/babies/" + babyA + "/memories/" + memoryId + "/image")
                        .file(validPng)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hasImage").value(true));

        String storedKey = memoryRepository.findById(memoryId).orElseThrow().getPhotoKey();
        Path storedPath = Paths.get("./target/test-uploads").resolve(storedKey).normalize();

        // Retrieve private image
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/memories/" + memoryId + "/image")
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(pngBytes));

        // Cross-parent image & memory access blocked
        mockMvc.perform(get("/api/v1/babies/" + babyA + "/memories/" + memoryId + "/image")
                        .header("Authorization", "Bearer " + parentB))
                .andExpect(status().isNotFound());

        // Reject unsupported type, path traversal filename, and oversized file (>5MB)
        MockMultipartFile badType = new MockMultipartFile("file", "doc.txt", "text/plain", "hello".getBytes());
        mockMvc.perform(multipart("/api/v1/babies/" + babyA + "/memories/" + memoryId + "/image")
                        .file(badType)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isBadRequest());

        MockMultipartFile badPath = new MockMultipartFile("file", "../evil.png", "image/png", pngBytes);
        mockMvc.perform(multipart("/api/v1/babies/" + babyA + "/memories/" + memoryId + "/image")
                        .file(badPath)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isBadRequest());

        byte[] oversized = new byte[5 * 1024 * 1024 + 10];
        MockMultipartFile tooBig = new MockMultipartFile("file", "big.png", "image/png", oversized);
        mockMvc.perform(multipart("/api/v1/babies/" + babyA + "/memories/" + memoryId + "/image")
                        .file(tooBig)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isBadRequest());

        // Delete memory and verify physical file cleanup
        mockMvc.perform(delete("/api/v1/babies/" + babyA + "/memories/" + memoryId)
                        .header("Authorization", "Bearer " + parentA))
                .andExpect(status().isOk());

        assertFalse(Files.exists(storedPath));
    }
}
