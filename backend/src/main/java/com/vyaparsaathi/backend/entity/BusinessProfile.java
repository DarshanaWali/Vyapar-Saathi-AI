package com.vyaparsaathi.backend.entity;

import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import com.vyaparsaathi.backend.entity.BusinessEnums.ComplianceStatus;
import com.vyaparsaathi.backend.entity.BusinessEnums.OwnerPriority;
import com.vyaparsaathi.backend.entity.BusinessEnums.RegistrationStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "businesses")
public class BusinessProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "business_name", nullable = false, length = 150)
    private String businessName;

    @Column(name = "tagline", length = 200)
    private String tagline;

    @Column(name = "business_category", nullable = false, length = 120)
    private String businessCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "business_model", nullable = false, length = 30)
    private BusinessMode businessModel = BusinessMode.MANUFACTURER;

    @Enumerated(EnumType.STRING)
    @Column(name = "registration_status", nullable = false, length = 30)
    private RegistrationStatus registrationStatus = RegistrationStatus.UNREGISTERED;

    @Column(name = "business_structure", nullable = false, length = 80)
    private String businessStructure = "Unregistered Home-Based Proprietorship";

    @Enumerated(EnumType.STRING)
    @Column(name = "udyam_status", nullable = false, length = 30)
    private ComplianceStatus udyamStatus = ComplianceStatus.NOT_REGISTERED;

    @Enumerated(EnumType.STRING)
    @Column(name = "gst_status", nullable = false, length = 30)
    private ComplianceStatus gstStatus = ComplianceStatus.NOT_REGISTERED;

    @Column(name = "employee_count", nullable = false)
    private Integer employeeCount = 0;

    @Column(name = "zero_employee_mode", nullable = false)
    private Boolean zeroEmployeeMode = false;

    @Column(name = "preferred_language", nullable = false, length = 50)
    private String preferredLanguage = "English";

    @Column(name = "location", nullable = false, length = 150)
    private String location;

    @Column(name = "owner_name", nullable = false, length = 120)
    private String ownerName;

    @Column(name = "owner_role", nullable = false, length = 100)
    private String ownerRole = "Founder & Lead Maker";

    @Column(name = "owner_weekly_hours_available", nullable = false)
    private Integer ownerWeeklyHoursAvailable = 34;

    @Column(name = "owner_hours_committed", nullable = false)
    private Integer ownerHoursCommitted = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "primary_priority", nullable = false, length = 40)
    private OwnerPriority primaryPriority = OwnerPriority.PROFITABILITY;

    @Enumerated(EnumType.STRING)
    @Column(name = "secondary_priority", nullable = false, length = 40)
    private OwnerPriority secondaryPriority = OwnerPriority.REDUCED_WORKLOAD;

    @Column(name = "cash_reserve_target", nullable = false, precision = 12, scale = 2)
    private BigDecimal cashReserveTarget = new BigDecimal("35000.00");

    @Column(name = "opening_cash_balance", nullable = false, precision = 12, scale = 2)
    private BigDecimal openingCashBalance = BigDecimal.ZERO;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Long getId() { return id; }
    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getBusinessCategory() { return businessCategory; }
    public void setBusinessCategory(String businessCategory) { this.businessCategory = businessCategory; }
    public BusinessMode getBusinessModel() { return businessModel; }
    public void setBusinessModel(BusinessMode businessModel) { this.businessModel = businessModel; }
    public RegistrationStatus getRegistrationStatus() { return registrationStatus; }
    public void setRegistrationStatus(RegistrationStatus registrationStatus) { this.registrationStatus = registrationStatus; }
    public String getBusinessStructure() { return businessStructure; }
    public void setBusinessStructure(String businessStructure) { this.businessStructure = businessStructure; }
    public ComplianceStatus getUdyamStatus() { return udyamStatus; }
    public void setUdyamStatus(ComplianceStatus udyamStatus) { this.udyamStatus = udyamStatus; }
    public ComplianceStatus getGstStatus() { return gstStatus; }
    public void setGstStatus(ComplianceStatus gstStatus) { this.gstStatus = gstStatus; }
    public Integer getEmployeeCount() { return employeeCount; }
    public void setEmployeeCount(Integer employeeCount) { this.employeeCount = employeeCount; }
    public Boolean getZeroEmployeeMode() { return zeroEmployeeMode; }
    public void setZeroEmployeeMode(Boolean zeroEmployeeMode) { this.zeroEmployeeMode = zeroEmployeeMode; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public String getOwnerRole() { return ownerRole; }
    public void setOwnerRole(String ownerRole) { this.ownerRole = ownerRole; }
    public Integer getOwnerWeeklyHoursAvailable() { return ownerWeeklyHoursAvailable; }
    public void setOwnerWeeklyHoursAvailable(Integer ownerWeeklyHoursAvailable) { this.ownerWeeklyHoursAvailable = ownerWeeklyHoursAvailable; }
    public Integer getOwnerHoursCommitted() { return ownerHoursCommitted; }
    public void setOwnerHoursCommitted(Integer ownerHoursCommitted) { this.ownerHoursCommitted = ownerHoursCommitted; }
    public OwnerPriority getPrimaryPriority() { return primaryPriority; }
    public void setPrimaryPriority(OwnerPriority primaryPriority) { this.primaryPriority = primaryPriority; }
    public OwnerPriority getSecondaryPriority() { return secondaryPriority; }
    public void setSecondaryPriority(OwnerPriority secondaryPriority) { this.secondaryPriority = secondaryPriority; }
    public BigDecimal getCashReserveTarget() { return cashReserveTarget; }
    public void setCashReserveTarget(BigDecimal cashReserveTarget) { this.cashReserveTarget = cashReserveTarget; }
    public BigDecimal getOpeningCashBalance() { return openingCashBalance; }
    public void setOpeningCashBalance(BigDecimal openingCashBalance) { this.openingCashBalance = openingCashBalance; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
