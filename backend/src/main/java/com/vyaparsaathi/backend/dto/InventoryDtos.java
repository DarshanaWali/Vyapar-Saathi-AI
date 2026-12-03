package com.vyaparsaathi.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class InventoryDtos {

    public record InventoryProductItem(
            Long productId,
            String sku,
            String name,
            String category,
            Integer stockQty,
            Integer reservedQty,
            Integer availableQty,
            Integer reorderPoint,
            Boolean slowMoving,
            String stockHealth
    ) {}

    public record RawMaterialResponse(
            Long id,
            Long businessId,
            String name,
            String category,
            String unit,
            BigDecimal stockQty,
            BigDecimal reorderPoint,
            BigDecimal unitCost,
            Boolean shortage,
            LocalDate lastUpdated
    ) {}

    public record CreateRawMaterialRequest(
            @NotBlank @Size(max = 180) String name,
            @NotBlank @Size(max = 80) String category,
            @NotBlank @Size(max = 40) String unit,
            @NotNull @DecimalMin("0.00") BigDecimal stockQty,
            @NotNull @DecimalMin("0.00") BigDecimal reorderPoint,
            @NotNull @DecimalMin("0.00") BigDecimal unitCost
    ) {}

    public record InventorySummaryResponse(
            Long businessId,
            int totalProducts,
            int lowStockCount,
            int outOfAvailableStockCount,
            int slowMovingCount,
            int rawMaterialShortageCount,
            List<InventoryProductItem> products,
            List<RawMaterialResponse> rawMaterials
    ) {}
}
