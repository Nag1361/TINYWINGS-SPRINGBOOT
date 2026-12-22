package com.tiny_wings.parent;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ParentRepository extends JpaRepository<Parent, Long> {

    @Query("SELECT p FROM Parent p JOIN FETCH p.user u WHERE LOWER(u.email) = LOWER(:email)")
    Optional<Parent> findByUserEmailWithUser(@Param("email") String email);

    @Query("SELECT p FROM Parent p JOIN FETCH p.user u WHERE u.id = :userId")
    Optional<Parent> findByUserIdWithUser(@Param("userId") Long userId);

    Optional<Parent> findByUserId(Long userId);
}
