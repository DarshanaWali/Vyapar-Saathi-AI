package com.vyaparsaathi.backend.dto;

import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import com.vyaparsaathi.backend.entity.BusinessEnums.ComplianceStatus;
import com.vyaparsaathi.backend.entity.BusinessEnums.OwnerPriority;
import com.vyaparsaathi.backend.entity.BusinessEnums.RegistrationStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Owner full name is required")
            @Size(max = 120)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Provide a valid email address")
            @Size(max = 160)
            String email,

            @Size(max = 30)
            String phone,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password,

            @NotBlank(message = "Business name is required")
            @Size(max = 150)
            String businessName,

            @Size(max = 120)
            String businessCategory,

            BusinessMode businessModel,
            RegistrationStatus registrationStatus,
            String businessStructure,
            ComplianceStatus udyamStatus,
            ComplianceStatus gstStatus,

            @Min(0)
            Integer employeeCount,

            String preferredLanguage,

            @Size(max = 150)
            String location,

            OwnerPriority primaryPriority,
            OwnerPriority secondaryPriority,

            @Min(1)
            Integer ownerWeeklyHoursAvailable,

            Boolean seedSampleCatalogue
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Provide a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record OwnerSummary(
            Long id,
            Long businessId,
            String fullName,
            String email,
            String phone,
            String role
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            long expiresInMs,
            OwnerSummary owner,
            BusinessProfileDtos.BusinessProfileResponse businessProfile
    ) {}
}
