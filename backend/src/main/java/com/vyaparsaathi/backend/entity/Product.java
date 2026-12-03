package com.vyaparsaathi.backend.entity;

import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(
    name = "products",
    indexes = { @Index(name = "idx_products_business", columnList = "business_id") },
    uniqueConstraints = { @UniqueConstraint(name = "uk_products_business_sku", columnNames = {"business_id", "sku"}) }
)
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @Column(name = "sku", nullable = false, length = 60)
    private String sku;

    @Column(name = "name", nullable = false, length = 180)
    private String name;

    @Column(name = "category", nullable = false, length = 80)
    private String category;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "selling_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal sellingPrice;

    @Column(name = "estimated_unit_cost", precision = 12, scale = 2)
    private BigDecimal estimatedUnitCost;

    @Column(name = "labor_cost_per_unit", precision = 12, scale = 2)
    private BigDecimal laborCostPerUnit;

    @Column(name = "packaging_cost_per_unit", precision = 12, scale = 2)
    private BigDecimal packagingCostPerUnit;

    @Column(name = "stock_qty", nullable = false)
    private Integer stockQty = 0;

    @Column(name = "reserved_qty", nullable = false)
    private Integer reservedQty = 0;

    @Column(name = "reorder_point", nullable = false)
    private Integer reorderPoint = 5;

    @Column(name = "production_time_mins", nullable = false)
    private Integer productionTimeMins = 45;

    @Column(name = "customisable", nullable = false)
    private Boolean customisable = true;

    @Column(name = "slow_moving", nullable = false)
    private Boolean slowMoving = false;

    @Column(name = "units_sold_last_30_days", nullable = false)
    private Integer unitsSoldLast30Days = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "mode", nullable = false, length = 30)
    private BusinessMode mode = BusinessMode.MANUFACTURER;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Long getId() { return id; }
    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getSellingPrice() { return sellingPrice; }
    public void setSellingPrice(BigDecimal sellingPrice) { this.sellingPrice = sellingPrice; }
    public BigDecimal getEstimatedUnitCost() { return estimatedUnitCost; }
    public void setEstimatedUnitCost(BigDecimal estimatedUnitCost) { this.estimatedUnitCost = estimatedUnitCost; }
    public BigDecimal getLaborCostPerUnit() { return laborCostPerUnit; }
    public void setLaborCostPerUnit(BigDecimal laborCostPerUnit) { this.laborCostPerUnit = laborCostPerUnit; }
    public BigDecimal getPackagingCostPerUnit() { return packagingCostPerUnit; }
    public void setPackagingCostPerUnit(BigDecimal packagingCostPerUnit) { this.packagingCostPerUnit = packagingCostPerUnit; }
    public Integer getStockQty() { return stockQty; }
    public void setStockQty(Integer stockQty) { this.stockQty = stockQty; }
    public Integer getReservedQty() { return reservedQty; }
    public void setReservedQty(Integer reservedQty) { this.reservedQty = reservedQty; }
    public Integer getReorderPoint() { return reorderPoint; }
    public void setReorderPoint(Integer reorderPoint) { this.reorderPoint = reorderPoint; }
    public Integer getProductionTimeMins() { return productionTimeMins; }
    public void setProductionTimeMins(Integer productionTimeMins) { this.productionTimeMins = productionTimeMins; }
    public Boolean getCustomisable() { return customisable; }
    public void setCustomisable(Boolean customisable) { this.customisable = customisable; }
    public Boolean getSlowMoving() { return slowMoving; }
    public void setSlowMoving(Boolean slowMoving) { this.slowMoving = slowMoving; }
    public Integer getUnitsSoldLast30Days() { return unitsSoldLast30Days; }
    public void setUnitsSoldLast30Days(Integer unitsSoldLast30Days) { this.unitsSoldLast30Days = unitsSoldLast30Days; }
    public BusinessMode getMode() { return mode; }
    public void setMode(BusinessMode mode) { this.mode = mode; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
