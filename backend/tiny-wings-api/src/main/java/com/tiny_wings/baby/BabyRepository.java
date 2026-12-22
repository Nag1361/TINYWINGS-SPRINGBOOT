package com.tiny_wings.baby;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BabyRepository extends JpaRepository<Baby, Long> {
    List<Baby> findByParentIdOrderByCreatedAtAsc(Long parentId);
    Optional<Baby> findByIdAndParentId(Long id, Long parentId);
    long countByParentId(Long parentId);
}
