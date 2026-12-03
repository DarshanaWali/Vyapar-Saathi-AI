package com.vyaparsaathi.backend.repository;

import com.vyaparsaathi.backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByBusinessIdOrderByCreatedAtDesc(Long businessId);
    boolean existsByBusinessIdAndSkuIgnoreCase(Long businessId, String sku);
}
