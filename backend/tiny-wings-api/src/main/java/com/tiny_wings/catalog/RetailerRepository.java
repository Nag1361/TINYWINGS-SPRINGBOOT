package com.tiny_wings.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RetailerRepository extends JpaRepository<Retailer, Long> {
    List<Retailer> findAllByEnabledTrueOrderByNameAsc();
    List<Retailer> findAllByOrderByNameAsc();
    Optional<Retailer> findByCodeIgnoreCase(String code);
    long countByEnabledTrue();
}
