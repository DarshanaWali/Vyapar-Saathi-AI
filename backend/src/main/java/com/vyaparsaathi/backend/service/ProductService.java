package com.vyaparsaathi.backend.service;

import com.vyaparsaathi.backend.dto.ProductDtos.CreateProductRequest;
import com.vyaparsaathi.backend.dto.ProductDtos.ProductResponse;
import com.vyaparsaathi.backend.entity.BusinessProfile;
import com.vyaparsaathi.backend.entity.Product;
import com.vyaparsaathi.backend.exception.BusinessConflictException;
import com.vyaparsaathi.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final BusinessProfileService businessProfileService;

    public ProductService(
            ProductRepository productRepository,
            BusinessProfileService businessProfileService) {
        this.productRepository = productRepository;
        this.businessProfileService = businessProfileService;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listForBusiness(Long businessId) {
        return productRepository.findByBusinessIdOrderByCreatedAtDesc(businessId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProductResponse createForBusiness(Long businessId, CreateProductRequest req) {
        BusinessProfile business = businessProfileService.findEntity(businessId);

        String sku = (req.sku() != null && !req.sku().isBlank())
                ? req.sku().trim().toUpperCase()
                : "MM-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        if (productRepository.existsByBusinessIdAndSkuIgnoreCase(businessId, sku)) {
            throw new BusinessConflictException("A product with SKU '" + sku + "' already exists for this business");
        }

        int stock = req.stockQty() != null ? req.stockQty() : 0;
        int reserved = req.reservedQty() != null ? req.reservedQty() : 0;
        if (reserved > stock) {
            throw new IllegalArgumentException("Reserved stock cannot exceed physical stock quantity");
        }

        Product product = new Product();
        product.setBusiness(business);
        product.setSku(sku);
        product.setName(req.name().trim());
        product.setCategory(req.category().trim());
        product.setDescription(req.description() != null ? req.description().trim() : null);
        product.setSellingPrice(req.sellingPrice());
        product.setEstimatedUnitCost(req.estimatedUnitCost());
        product.setLaborCostPerUnit(req.laborCostPerUnit());
        product.setPackagingCostPerUnit(req.packagingCostPerUnit());
        product.setStockQty(stock);
        product.setReservedQty(reserved);
        product.setReorderPoint(req.reorderPoint() != null ? req.reorderPoint() : 5);
        product.setProductionTimeMins(req.productionTimeMins() != null ? req.productionTimeMins() : 45);
        product.setCustomisable(req.customisable() != null ? req.customisable() : true);
        product.setSlowMoving(req.slowMoving() != null ? req.slowMoving() : false);
        product.setUnitsSoldLast30Days(0);
        product.setMode(req.mode() != null ? req.mode() : business.getBusinessModel());

        return toResponse(productRepository.save(product));
    }

    public ProductResponse toResponse(Product p) {
        int available = Math.max(0, p.getStockQty() - p.getReservedQty());
        return new ProductResponse(
                p.getId(),
                p.getBusiness().getId(),
                p.getSku(),
                p.getName(),
                p.getCategory(),
                p.getDescription(),
                p.getSellingPrice(),
                p.getEstimatedUnitCost(),
                p.getLaborCostPerUnit(),
                p.getPackagingCostPerUnit(),
                p.getStockQty(),
                p.getReservedQty(),
                available,
                p.getReorderPoint(),
                p.getProductionTimeMins(),
                p.getCustomisable(),
                p.getSlowMoving(),
                p.getUnitsSoldLast30Days(),
                p.getMode(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}
