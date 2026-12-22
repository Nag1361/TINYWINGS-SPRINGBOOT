package com.tiny_wings.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {
    List<ProductCategory> findAllByActiveTrueOrderByDisplayOrderAscNameAsc();
    List<ProductCategory> findAllByOrderByDisplayOrderAscNameAsc();
    Optional<ProductCategory> findBySlugIgnoreCase(String slug);
    boolean existsBySlugIgnoreCase(String slug);
}
