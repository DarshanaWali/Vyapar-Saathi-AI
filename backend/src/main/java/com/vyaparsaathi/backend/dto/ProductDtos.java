package com.vyaparsaathi.backend.dto;

import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;

public class ProductDtos {

    public record CreateProductRequest(
            @Size(max = 60)
            String sku,

            @NotBlank(message = "Product name is required")
            @Size(max = 180)
            String name,

            @NotBlank(message = "Category is required")
            @Size(max = 80)
            String category,

            @Size(max = 500)
            String description,

            @NotNull(message = "Selling price is required")
            @DecimalMin(value = "0.01", message = "Selling price must be greater than zero")
            BigDecimal sellingPrice,

            // Costing fields remain optional so makers are never forced to enter full BOM costs upfront
            @DecimalMin("0.00")
            BigDecimal estimatedUnitCost,

            @DecimalMin("0.00")
            BigDecimal laborCostPerUnit,

            @DecimalMin("0.00")
            BigDecimal packagingCostPerUnit,

            @Min(0)
            Integer stockQty,

            @Min(0)
            Integer reservedQty,

            @Min(0)
            Integer reorderPoint,

            @Min(1)
            Integer productionTimeMins,

            Boolean customisable,
            Boolean slowMoving,
            BusinessMode mode
    ) {}

    public record ProductResponse(
            Long id,
            Long businessId,
            String sku,
            String name,
            String category,
            String description,
            BigDecimal sellingPrice,
            BigDecimal estimatedUnitCost,
            BigDecimal laborCostPerUnit,
            BigDecimal packagingCostPerUnit,
            Integer stockQty,
            Integer reservedQty,
            Integer availableQty,
            Integer reorderPoint,
            Integer productionTimeMins,
            Boolean customisable,
            Boolean slowMoving,
            Integer unitsSoldLast30Days,
            BusinessMode mode,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
