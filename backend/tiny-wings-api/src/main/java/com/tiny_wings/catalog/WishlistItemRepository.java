package com.tiny_wings.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {

    @Query("SELECT w FROM WishlistItem w "
            + "JOIN FETCH w.product p "
            + "JOIN FETCH p.category c "
            + "JOIN FETCH p.retailer r "
            + "WHERE w.parent.id = :parentId "
            + "ORDER BY w.createdAt DESC")
    List<WishlistItem> findAllByParentIdWithProduct(@Param("parentId") Long parentId);

    Optional<WishlistItem> findByParentIdAndProductId(Long parentId, Long productId);

    boolean existsByParentIdAndProductId(Long parentId, Long productId);
}
