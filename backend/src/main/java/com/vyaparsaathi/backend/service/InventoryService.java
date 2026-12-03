package com.vyaparsaathi.backend.service;

import com.vyaparsaathi.backend.dto.InventoryDtos.CreateRawMaterialRequest;
import com.vyaparsaathi.backend.dto.InventoryDtos.InventoryProductItem;
import com.vyaparsaathi.backend.dto.InventoryDtos.InventorySummaryResponse;
import com.vyaparsaathi.backend.dto.InventoryDtos.RawMaterialResponse;
import com.vyaparsaathi.backend.entity.BusinessProfile;
import com.vyaparsaathi.backend.entity.Product;
import com.vyaparsaathi.backend.entity.RawMaterial;
import com.vyaparsaathi.backend.repository.ProductRepository;
import com.vyaparsaathi.backend.repository.RawMaterialRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final RawMaterialRepository rawMaterialRepository;
    private final BusinessProfileService businessProfileService;

    public InventoryService(
            ProductRepository productRepository,
            RawMaterialRepository rawMaterialRepository,
            BusinessProfileService businessProfileService) {
        this.productRepository = productRepository;
        this.rawMaterialRepository = rawMaterialRepository;
        this.businessProfileService = businessProfileService;
    }

    @Transactional(readOnly = true)
    public InventorySummaryResponse getInventoryForBusiness(Long businessId) {
        List<Product> products = productRepository.findByBusinessIdOrderByCreatedAtDesc(businessId);
        List<RawMaterial> materials = rawMaterialRepository.findByBusinessIdOrderByNameAsc(businessId);

        List<InventoryProductItem> productItems = products.stream()
                .map(p -> {
                    int available = Math.max(0, p.getStockQty() - p.getReservedQty());
                    String health;
                    if (available == 0) {
                        health = "OUT_OF_AVAILABLE_STOCK";
                    } else if (available <= p.getReorderPoint()) {
                        health = "LOW_STOCK";
                    } else if (Boolean.TRUE.equals(p.getSlowMoving())) {
                        health = "SLOW_MOVING";
                    } else {
                        health = "HEALTHY";
                    }
                    return new InventoryProductItem(
                            p.getId(),
                            p.getSku(),
                            p.getName(),
                            p.getCategory(),
                            p.getStockQty(),
                            p.getReservedQty(),
                            available,
                            p.getReorderPoint(),
                            p.getSlowMoving(),
                            health
                    );
                })
                .toList();

        List<RawMaterialResponse> materialItems = materials.stream()
                .map(this::toMaterialResponse)
                .toList();

        int lowStockCount = (int) productItems.stream()
                .filter(p -> "LOW_STOCK".equals(p.stockHealth()))
                .count();
        int outCount = (int) productItems.stream()
                .filter(p -> "OUT_OF_AVAILABLE_STOCK".equals(p.stockHealth()))
                .count();
        int slowCount = (int) productItems.stream()
                .filter(p -> Boolean.TRUE.equals(p.slowMoving()))
                .count();
        int shortageCount = (int) materialItems.stream()
                .filter(m -> Boolean.TRUE.equals(m.shortage()))
                .count();

        return new InventorySummaryResponse(
                businessId,
                productItems.size(),
                lowStockCount,
                outCount,
                slowCount,
                shortageCount,
                productItems,
                materialItems
        );
    }

    @Transactional
    public RawMaterialResponse addRawMaterial(Long businessId, CreateRawMaterialRequest req) {
        BusinessProfile business = businessProfileService.findEntity(businessId);
        RawMaterial material = new RawMaterial();
        material.setBusiness(business);
        material.setName(req.name().trim());
        material.setCategory(req.category().trim());
        material.setUnit(req.unit().trim());
        material.setStockQty(req.stockQty());
        material.setReorderPoint(req.reorderPoint());
        material.setUnitCost(req.unitCost());
        material.setLastUpdated(LocalDate.now());
        return toMaterialResponse(rawMaterialRepository.save(material));
    }

    private RawMaterialResponse toMaterialResponse(RawMaterial m) {
        boolean shortage = m.getStockQty().compareTo(m.getReorderPoint()) <= 0;
        return new RawMaterialResponse(
                m.getId(),
                m.getBusiness().getId(),
                m.getName(),
                m.getCategory(),
                m.getUnit(),
                m.getStockQty(),
                m.getReorderPoint(),
                m.getUnitCost(),
                shortage,
                m.getLastUpdated()
        );
    }
}
