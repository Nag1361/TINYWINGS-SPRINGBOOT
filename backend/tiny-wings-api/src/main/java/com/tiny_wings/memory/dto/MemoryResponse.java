package com.tiny_wings.memory.dto;

import com.tiny_wings.memory.Memory;
import com.tiny_wings.memory.MemoryCategory;
import java.time.Instant;
import java.time.LocalDate;

public record MemoryResponse(
        Long id,
        Long babyId,
        String title,
        String description,
        LocalDate memoryDate,
        MemoryCategory category,
        boolean hasImage,
        String imageUrl,
        Instant createdAt,
        Instant updatedAt
) {
    public static MemoryResponse from(Memory memory) {
        boolean hasImage = memory.getPhotoKey() != null && !memory.getPhotoKey().isBlank();
        String imageUrl = hasImage
                ? "/api/v1/babies/" + memory.getBaby().getId() + "/memories/" + memory.getId() + "/image"
                : null;
        return new MemoryResponse(
                memory.getId(),
                memory.getBaby().getId(),
                memory.getTitle(),
                memory.getDescription(),
                memory.getMemoryDate(),
                memory.getCategory(),
                hasImage,
                imageUrl,
                memory.getCreatedAt(),
                memory.getUpdatedAt()
        );
    }
}
