package com.vyaparsaathi.backend.repository;

import com.vyaparsaathi.backend.entity.BusinessProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessProfileRepository extends JpaRepository<BusinessProfile, Long> {
}
