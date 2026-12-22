package com.tiny_wings.baby;

import com.tiny_wings.baby.dto.BabyRequest;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.common.storage.StorageService;
import com.tiny_wings.common.storage.StorageService.StoredResource;
import com.tiny_wings.memory.Memory;
import com.tiny_wings.memory.MemoryRepository;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentService;
import com.tiny_wings.security.SecurityUtils;
import jakarta.persistence.EntityManager;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class BabyService {

    private final BabyRepository babyRepository;
    private final MemoryRepository memoryRepository;
    private final ParentService parentService;
    private final StorageService storageService;
    private final EntityManager entityManager;

    public BabyService(
            BabyRepository babyRepository,
            MemoryRepository memoryRepository,
            ParentService parentService,
            StorageService storageService,
            EntityManager entityManager) {
        this.babyRepository = babyRepository;
        this.memoryRepository = memoryRepository;
        this.parentService = parentService;
        this.storageService = storageService;
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public List<BabyResponse> listBabies() {
        Long parentId = SecurityUtils.currentParentId();
        return babyRepository.findByParentIdOrderByCreatedAtAsc(parentId)
                .stream()
                .map(BabyResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BabyResponse getBaby(Long babyId) {
        return BabyResponse.from(requireOwnedBaby(babyId));
    }

    @Transactional
    public BabyResponse createBaby(BabyRequest request) {
        Parent parent = parentService.getCurrentParentEntity();
        Baby baby = new Baby();
        baby.setParent(parent);
        applyRequest(baby, request);
        Baby saved = babyRepository.save(baby);
        return BabyResponse.from(saved);
    }

    @Transactional
    public BabyResponse updateBaby(Long babyId, BabyRequest request) {
        Baby baby = requireOwnedBaby(babyId);
        applyRequest(baby, request);
        Baby saved = babyRepository.save(baby);
        return BabyResponse.from(saved);
    }

    @Transactional
    public void deleteBaby(Long babyId) {
        Baby baby = requireOwnedBaby(babyId);
        List<String> keysToDelete = new ArrayList<>();
        if (baby.getPhotoKey() != null && !baby.getPhotoKey().isBlank()) {
            keysToDelete.add(baby.getPhotoKey());
        }
        for (Memory memory : memoryRepository.findByBabyIdOrderByMemoryDateDescCreatedAtDesc(babyId)) {
            if (memory.getPhotoKey() != null && !memory.getPhotoKey().isBlank()) {
                keysToDelete.add(memory.getPhotoKey());
            }
        }
        babyRepository.flush();
        entityManager.clear();
        babyRepository.deleteById(babyId);
        entityManager.flush();
        for (String key : keysToDelete) {
            storageService.delete(key);
        }
    }

    @Transactional
    public BabyResponse uploadPhoto(Long babyId, MultipartFile file) {
        Baby baby = requireOwnedBaby(babyId);
        String newKey = storageService.storeImage(file, "babies");
        String oldKey = baby.getPhotoKey();
        baby.setPhotoKey(newKey);
        Baby saved = babyRepository.save(baby);
        if (oldKey != null && !oldKey.equals(newKey)) {
            storageService.delete(oldKey);
        }
        return BabyResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public StoredResource loadPhoto(Long babyId) {
        Baby baby = requireOwnedBaby(babyId);
        if (baby.getPhotoKey() == null || baby.getPhotoKey().isBlank()) {
            throw new ResourceNotFoundException("Baby photo not found");
        }
        return storageService.load(baby.getPhotoKey());
    }

    @Transactional
    public BabyResponse deletePhoto(Long babyId) {
        Baby baby = requireOwnedBaby(babyId);
        String oldKey = baby.getPhotoKey();
        baby.setPhotoKey(null);
        Baby saved = babyRepository.save(baby);
        if (oldKey != null) {
            storageService.delete(oldKey);
        }
        return BabyResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public Baby requireOwnedBaby(Long babyId) {
        Long parentId = SecurityUtils.currentParentId();
        return babyRepository.findByIdAndParentId(babyId, parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Baby profile not found"));
    }

    private void applyRequest(Baby baby, BabyRequest request) {
        baby.setName(request.name().trim());
        baby.setDateOfBirth(request.dateOfBirth());
        baby.setSex(request.sex() != null ? request.sex() : BabySex.PREFER_NOT_TO_SAY);
        baby.setBirthWeightKg(request.birthWeightKg());
        baby.setBirthHeightCm(request.birthHeightCm());
        baby.setBloodGroup(trimToNull(request.bloodGroup()));
        baby.setNotes(trimToNull(request.notes()));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
