package com.tiny_wings.memory;

import static com.tiny_wings.common.util.TextUtils.trimToNull;

import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.common.storage.StorageService;
import com.tiny_wings.common.storage.StorageService.StoredResource;
import com.tiny_wings.memory.dto.MemoryRequest;
import com.tiny_wings.memory.dto.MemoryResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MemoryService {

    private final MemoryRepository memoryRepository;
    private final BabyService babyService;
    private final StorageService storageService;

    public MemoryService(
            MemoryRepository memoryRepository,
            BabyService babyService,
            StorageService storageService
    ) {
        this.memoryRepository = memoryRepository;
        this.babyService = babyService;
        this.storageService = storageService;
    }

    @Transactional(readOnly = true)
    public List<MemoryResponse> list(Long babyId, MemoryCategory category, String sort) {
        babyService.requireOwnedBaby(babyId);
        List<Memory> records = "asc".equalsIgnoreCase(sort)
                ? memoryRepository.findByBabyIdOrderByMemoryDateAscCreatedAtAsc(babyId)
                : memoryRepository.findByBabyIdOrderByMemoryDateDescCreatedAtDesc(babyId);

        return records.stream()
                .filter(m -> category == null || m.getCategory() == category)
                .map(MemoryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public MemoryResponse get(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        return MemoryResponse.from(findOwned(babyId, id));
    }

    @Transactional
    public MemoryResponse create(Long babyId, MemoryRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        validateMemoryDate(baby, request);
        Memory memory = new Memory();
        memory.setBaby(baby);
        applyRequest(memory, request);
        return MemoryResponse.from(memoryRepository.save(memory));
    }

    @Transactional
    public MemoryResponse update(Long babyId, Long id, MemoryRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        validateMemoryDate(baby, request);
        Memory memory = findOwned(babyId, id);
        applyRequest(memory, request);
        return MemoryResponse.from(memoryRepository.save(memory));
    }

    @Transactional
    public void delete(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Memory memory = findOwned(babyId, id);
        String oldKey = memory.getPhotoKey();
        memoryRepository.delete(memory);
        if (oldKey != null) {
            storageService.delete(oldKey);
        }
    }

    @Transactional
    public MemoryResponse uploadImage(Long babyId, Long id, MultipartFile file) {
        babyService.requireOwnedBaby(babyId);
        Memory memory = findOwned(babyId, id);
        String oldKey = memory.getPhotoKey();
        String newKey = storageService.storeImage(file, "memories");
        try {
            memory.setPhotoKey(newKey);
            Memory saved = memoryRepository.saveAndFlush(memory);
            if (oldKey != null && !oldKey.equals(newKey)) {
                storageService.delete(oldKey);
            }
            return MemoryResponse.from(saved);
        } catch (RuntimeException ex) {
            storageService.delete(newKey);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public StoredResource loadImage(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Memory memory = findOwned(babyId, id);
        if (memory.getPhotoKey() == null || memory.getPhotoKey().isBlank()) {
            throw new ResourceNotFoundException("Memory photograph not found");
        }
        return storageService.load(memory.getPhotoKey());
    }

    @Transactional
    public MemoryResponse deleteImage(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Memory memory = findOwned(babyId, id);
        String oldKey = memory.getPhotoKey();
        memory.setPhotoKey(null);
        Memory saved = memoryRepository.save(memory);
        if (oldKey != null) {
            storageService.delete(oldKey);
        }
        return MemoryResponse.from(saved);
    }

    private Memory findOwned(Long babyId, Long id) {
        return memoryRepository.findByIdAndBabyId(id, babyId)
                .orElseThrow(() -> new ResourceNotFoundException("Memory not found"));
    }

    private void validateMemoryDate(Baby baby, MemoryRequest request) {
        if (request.memoryDate().isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Memory date cannot be before baby's date of birth");
        }
    }

    private void applyRequest(Memory memory, MemoryRequest request) {
        memory.setTitle(request.title().trim());
        memory.setDescription(trimToNull(request.description()));
        memory.setMemoryDate(request.memoryDate());
        memory.setCategory(request.category());
    }
}
