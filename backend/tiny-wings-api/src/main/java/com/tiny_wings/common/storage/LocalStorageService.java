package com.tiny_wings.common.storage;

import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import jakarta.annotation.PostConstruct;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LocalStorageService implements StorageService {

    private static final int MAX_DIMENSION = 12000;
    private static final Set<String> ALLOWED_SUBFOLDERS = Set.of("babies", "memories");
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Map<String, String> MIME_TO_EXT = Map.of(
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private final Path rootLocation;
    private final long maxFileBytes;

    public LocalStorageService(
            @Value("${app.storage.local-dir:./uploads}") String localDir,
            @Value("${app.storage.max-file-bytes:5242880}") long maxFileBytes
    ) {
        this.rootLocation = Paths.get(localDir).toAbsolutePath().normalize();
        this.maxFileBytes = maxFileBytes;
    }

    @PostConstruct
    void init() {
        try {
            Files.createDirectories(rootLocation);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize local upload storage directory", ex);
        }
    }

    @Override
    public String storeImage(MultipartFile file, String subfolder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file must not be empty");
        }
        if (file.getSize() > maxFileBytes) {
            throw new BadRequestException("Image size exceeds the maximum allowed limit");
        }
        if (subfolder == null || !ALLOWED_SUBFOLDERS.contains(subfolder)) {
            throw new BadRequestException("Invalid storage category");
        }

        String contentType = file.getContentType();
        String extension = contentType == null
                ? null
                : MIME_TO_EXT.get(contentType.toLowerCase(Locale.ROOT).trim());
        if (extension == null) {
            throw new BadRequestException("Only JPEG, PNG, and WebP images are allowed");
        }

        validateOriginalFilenameExtension(file.getOriginalFilename(), extension);

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Could not read uploaded image");
        }

        validateImageMagicBytes(bytes, extension);
        validateImageDimensions(bytes, extension);

        String safeFilename = UUID.randomUUID() + "." + extension;
        Path targetDir = rootLocation.resolve(subfolder).normalize();
        if (!targetDir.startsWith(rootLocation)) {
            throw new BadRequestException("Invalid storage path");
        }

        try {
            Files.createDirectories(targetDir);
            Path destinationFile = targetDir.resolve(safeFilename).normalize();
            if (!destinationFile.startsWith(targetDir)) {
                throw new BadRequestException("Invalid file path");
            }
            try (InputStream inputStream = new ByteArrayInputStream(bytes)) {
                Files.copy(inputStream, destinationFile, StandardCopyOption.REPLACE_EXISTING);
            }
            return subfolder + "/" + safeFilename;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded image", ex);
        }
    }

    @Override
    public StoredResource load(String storageKey) {
        Path resolved = resolveSafeKey(storageKey);
        if (resolved == null || !Files.exists(resolved) || !Files.isRegularFile(resolved)) {
            throw new ResourceNotFoundException("Media not found");
        }
        try {
            Resource resource = new UrlResource(resolved.toUri());
            String contentType = detectContentType(resolved);
            return new StoredResource(resource, contentType);
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Media not found");
        }
    }

    @Override
    public void delete(String storageKey) {
        Path resolved = resolveSafeKey(storageKey);
        if (resolved != null) {
            try {
                Files.deleteIfExists(resolved);
            } catch (IOException ignored) {
                // Best-effort cleanup
            }
        }
    }

    private Path resolveSafeKey(String storageKey) {
        if (storageKey == null || storageKey.isBlank() || storageKey.contains("..")) {
            return null;
        }
        Path resolved = rootLocation.resolve(storageKey).normalize();
        if (!resolved.startsWith(rootLocation) || resolved.equals(rootLocation)) {
            return null;
        }
        return resolved;
    }

    private void validateOriginalFilenameExtension(String originalFilename, String expectedExt) {
        if (originalFilename == null || originalFilename.isBlank()) {
            return;
        }
        if (originalFilename.contains("..") || originalFilename.contains("/") || originalFilename.contains("\\")) {
            throw new BadRequestException("Invalid filename");
        }
        int dotIdx = originalFilename.lastIndexOf('.');
        if (dotIdx <= 0 || dotIdx == originalFilename.length() - 1) {
            return;
        }
        String fileExt = originalFilename.substring(dotIdx + 1).toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(fileExt)) {
            throw new BadRequestException("Unsupported image file extension");
        }
        boolean matches = expectedExt.equals(fileExt)
                || ("jpg".equals(expectedExt) && "jpeg".equals(fileExt));
        if (!matches) {
            throw new BadRequestException("File extension does not match image content type");
        }
    }

    private void validateImageMagicBytes(byte[] bytes, String extension) {
        if (bytes.length < 4) {
            throw new BadRequestException("Uploaded file is not a valid image");
        }
        boolean valid = switch (extension) {
            case "jpg" -> (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
            case "png" -> bytes.length >= 8
                    && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                    && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A;
            case "webp" -> bytes.length >= 12
                    && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                    && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
            default -> false;
        };
        if (!valid) {
            throw new BadRequestException("File content does not match declared image type");
        }
    }

    private void validateImageDimensions(byte[] bytes, String extension) {
        if ("webp".equals(extension)) {
            validateWebpDimensions(bytes);
            return;
        }
        try (InputStream in = new ByteArrayInputStream(bytes)) {
            BufferedImage image = ImageIO.read(in);
            if (image == null || image.getWidth() <= 0 || image.getHeight() <= 0) {
                throw new BadRequestException("Uploaded image could not be decoded");
            }
            if (image.getWidth() > MAX_DIMENSION || image.getHeight() > MAX_DIMENSION) {
                throw new BadRequestException("Image dimensions exceed allowed maximum");
            }
        } catch (IOException ex) {
            throw new BadRequestException("Uploaded image could not be decoded");
        }
    }

    private void validateWebpDimensions(byte[] bytes) {
        if (bytes.length < 30) {
            throw new BadRequestException("Uploaded WebP image is malformed");
        }
        String chunk = new String(bytes, 12, 4);
        int width = 0;
        int height = 0;
        if ("VP8X".equals(chunk) && bytes.length >= 30) {
            width = 1 + ((bytes[24] & 0xFF) | ((bytes[25] & 0xFF) << 8) | ((bytes[26] & 0xFF) << 16));
            height = 1 + ((bytes[27] & 0xFF) | ((bytes[28] & 0xFF) << 8) | ((bytes[29] & 0xFF) << 16));
        } else if ("VP8L".equals(chunk) && bytes.length >= 25) {
            int b0 = bytes[21] & 0xFF;
            int b1 = bytes[22] & 0xFF;
            int b2 = bytes[23] & 0xFF;
            int b3 = bytes[24] & 0xFF;
            width = 1 + (((b1 & 0x3F) << 8) | b0);
            height = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6));
        } else if ("VP8 ".equals(chunk) && bytes.length >= 30) {
            width = ((bytes[26] & 0xFF) | ((bytes[27] & 0xFF) << 8)) & 0x3FFF;
            height = ((bytes[28] & 0xFF) | ((bytes[29] & 0xFF) << 8)) & 0x3FFF;
        }
        if (width <= 0 || height <= 0 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
            throw new BadRequestException("WebP image dimensions are invalid or exceed maximum");
        }
    }

    private String detectContentType(Path path) {
        String name = path.getFileName().toString().toLowerCase(Locale.ROOT);
        if (name.endsWith(".png")) {
            return "image/png";
        }
        if (name.endsWith(".webp")) {
            return "image/webp";
        }
        return "image/jpeg";
    }
}
