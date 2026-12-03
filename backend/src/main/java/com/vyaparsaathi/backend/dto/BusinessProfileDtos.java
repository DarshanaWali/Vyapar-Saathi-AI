package com.vyaparsaathi.backend.dto;

import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import com.vyaparsaathi.backend.entity.BusinessEnums.ComplianceStatus;
import com.vyaparsaathi.backend.entity.BusinessEnums.OwnerPriority;
import com.vyaparsaathi.backend.entity.BusinessEnums.RegistrationStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;

public class BusinessProfileDtos {

    public record BusinessProfileRequest(
            @NotBlank(message = "Business name is required")
            @Size(max = 150)
            String businessName,

            @Size(max = 200)
            String tagline,

            @NotBlank(message = "Business category is required")
            @Size(max = 120)
            String businessCategory,

            BusinessMode businessModel,
            RegistrationStatus registrationStatus,

            @Size(max = 80)
            String businessStructure,

            ComplianceStatus udyamStatus,
            ComplianceStatus gstStatus,

            @Min(0)
            Integer employeeCount,

            Boolean zeroEmployeeMode,

            @Size(max = 50)
            String preferredLanguage,

            @NotBlank(message = "Location is required")
            @Size(max = 150)
            String location,

            @Size(max = 120)
            String ownerName,

            @Size(max = 100)
            String ownerRole,

            @Min(4)
            @Max(112)
            Integer ownerWeeklyHoursAvailable,

            @Min(0)
            Integer ownerHoursCommitted,

            OwnerPriority primaryPriority,
            OwnerPriority secondaryPriority,

            @DecimalMin("0.00")
            BigDecimal cashReserveTarget,

            @DecimalMin("0.00")
            BigDecimal openingCashBalance
    ) {}

    public record BusinessProfileResponse(
            Long id,
            String businessName,
            String tagline,
            String businessCategory,
            BusinessMode businessModel,
            RegistrationStatus registrationStatus,
            String businessStructure,
            ComplianceStatus udyamStatus,
            ComplianceStatus gstStatus,
            Integer employeeCount,
            Boolean zeroEmployeeMode,
            String preferredLanguage,
            String location,
            String ownerName,
            String ownerRole,
            Integer ownerWeeklyHoursAvailable,
            Integer ownerHoursCommitted,
            OwnerPriority primaryPriority,
            OwnerPriority secondaryPriority,
            BigDecimal cashReserveTarget,
            BigDecimal openingCashBalance,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
