package com.tiny_wings.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CuratedProductRepository extends JpaRepository<CuratedProduct, Long> {

    @Query("SELECT p FROM CuratedProduct p JOIN FETCH p.category c JOIN FETCH p.retailer r ORDER BY p.featured DESC, p.updatedAt DESC")
    List<CuratedProduct> findAllWithRelations();

    @Query("SELECT p FROM CuratedProduct p JOIN FETCH p.category c JOIN FETCH p.retailer r "
            + "WHERE p.active = true AND c.active = true AND r.enabled = true "
            + "ORDER BY p.featured DESC, p.updatedAt DESC")
    List<CuratedProduct> findAllStoreVisible();

    @Query("SELECT p FROM CuratedProduct p JOIN FETCH p.category c JOIN FETCH p.retailer r "
            + "WHERE LOWER(p.slug) = LOWER(:slug) AND p.active = true AND c.active = true AND r.enabled = true")
    Optional<CuratedProduct> findVisibleBySlug(@Param("slug") String slug);

    @Query("SELECT p FROM CuratedProduct p JOIN FETCH p.category c JOIN FETCH p.retailer r WHERE p.id = :id")
    Optional<CuratedProduct> findByIdWithRelations(@Param("id") Long id);

    boolean existsBySlugIgnoreCase(String slug);

    long countByActiveTrue();
}
