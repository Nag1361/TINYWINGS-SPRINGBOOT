package com.tiny_wings.common.storage;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

/**
 * Storage abstraction for private user-uploaded media (baby profile photos, memory photos).
 * Development uses {@link LocalStorageService}; production deployments can supply an S3/GCS
 * implementation behind this interface without changing domain services.
 */
public interface StorageService {

    String storeImage(MultipartFile file, String subfolder);

    StoredResource load(String storageKey);

    void delete(String storageKey);

    record StoredResource(Resource resource, String contentType) {}
}
