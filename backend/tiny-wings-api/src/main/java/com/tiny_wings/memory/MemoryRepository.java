package com.tiny_wings.memory;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemoryRepository extends JpaRepository<Memory, Long> {
    List<Memory> findByBabyIdOrderByMemoryDateDescCreatedAtDesc(Long babyId);
    List<Memory> findByBabyIdOrderByMemoryDateAscCreatedAtAsc(Long babyId);
    Optional<Memory> findByIdAndBabyId(Long id, Long babyId);
}
