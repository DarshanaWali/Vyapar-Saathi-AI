package com.vyaparsaathi.backend.repository;

import com.vyaparsaathi.backend.entity.OwnerUser;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OwnerUserRepository extends JpaRepository<OwnerUser, Long> {

    @EntityGraph(attributePaths = "business")
    Optional<OwnerUser> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = "business")
    Optional<OwnerUser> findWithBusinessById(Long id);
}
