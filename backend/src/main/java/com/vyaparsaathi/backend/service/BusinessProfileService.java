package com.vyaparsaathi.backend.service;

import com.vyaparsaathi.backend.dto.BusinessProfileDtos.BusinessProfileRequest;
import com.vyaparsaathi.backend.dto.BusinessProfileDtos.BusinessProfileResponse;
import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import com.vyaparsaathi.backend.entity.BusinessEnums.ComplianceStatus;
import com.vyaparsaathi.backend.entity.BusinessEnums.OwnerPriority;
import com.vyaparsaathi.backend.entity.BusinessEnums.RegistrationStatus;
import com.vyaparsaathi.backend.entity.BusinessProfile;
import com.vyaparsaathi.backend.exception.ResourceNotFoundException;
import com.vyaparsaathi.backend.repository.BusinessProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BusinessProfileService {

    private final BusinessProfileRepository businessProfileRepository;

    public BusinessProfileService(BusinessProfileRepository businessProfileRepository) {
        this.businessProfileRepository = businessProfileRepository;
    }

    @Transactional(readOnly = true)
    public BusinessProfileResponse getProfileForBusiness(Long businessId) {
        BusinessProfile profile = findEntity(businessId);
        return toResponse(profile);
    }

    @Transactional
    public BusinessProfileResponse updateProfileForBusiness(Long businessId, BusinessProfileRequest req) {
        BusinessProfile profile = findEntity(businessId);
        applyRequest(profile, req);
        BusinessProfile saved = businessProfileRepository.save(profile);
        return toResponse(saved);
    }

    public BusinessProfile findEntity(Long businessId) {
        return businessProfileRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business profile not found"));
    }

    private void applyRequest(BusinessProfile profile, BusinessProfileRequest req) {
        profile.setBusinessName(req.businessName().trim());
        if (req.tagline() != null) {
            profile.setTagline(req.tagline().trim());
        }
        profile.setBusinessCategory(req.businessCategory().trim());
        if (req.businessModel() != null) {
            profile.setBusinessModel(req.businessModel());
        }
        if (req.registrationStatus() != null) {
            profile.setRegistrationStatus(req.registrationStatus());
        }
        if (req.businessStructure() != null && !req.businessStructure().isBlank()) {
            profile.setBusinessStructure(req.businessStructure().trim());
        }
        if (req.udyamStatus() != null) {
            profile.setUdyamStatus(req.udyamStatus());
        }
        if (req.gstStatus() != null) {
            profile.setGstStatus(req.gstStatus());
        }
        if (req.employeeCount() != null) {
            profile.setEmployeeCount(req.employeeCount());
            if (req.zeroEmployeeMode() == null) {
                profile.setZeroEmployeeMode(req.employeeCount() == 0);
            }
        }
        if (req.zeroEmployeeMode() != null) {
            profile.setZeroEmployeeMode(req.zeroEmployeeMode());
        }
        if (req.preferredLanguage() != null && !req.preferredLanguage().isBlank()) {
            profile.setPreferredLanguage(req.preferredLanguage().trim());
        }
        profile.setLocation(req.location().trim());
        if (req.ownerName() != null && !req.ownerName().isBlank()) {
            profile.setOwnerName(req.ownerName().trim());
        }
        if (req.ownerRole() != null && !req.ownerRole().isBlank()) {
            profile.setOwnerRole(req.ownerRole().trim());
        }
        if (req.ownerWeeklyHoursAvailable() != null) {
            profile.setOwnerWeeklyHoursAvailable(req.ownerWeeklyHoursAvailable());
        }
        if (req.ownerHoursCommitted() != null) {
            profile.setOwnerHoursCommitted(req.ownerHoursCommitted());
        }
        if (req.primaryPriority() != null) {
            profile.setPrimaryPriority(req.primaryPriority());
        }
        if (req.secondaryPriority() != null) {
            profile.setSecondaryPriority(req.secondaryPriority());
        }
        if (req.cashReserveTarget() != null) {
            profile.setCashReserveTarget(req.cashReserveTarget());
        }
        if (req.openingCashBalance() != null) {
            profile.setOpeningCashBalance(req.openingCashBalance());
        }
    }

    public BusinessProfileResponse toResponse(BusinessProfile entity) {
        return new BusinessProfileResponse(
                entity.getId(),
                entity.getBusinessName(),
                entity.getTagline(),
                entity.getBusinessCategory(),
                entity.getBusinessModel() != null ? entity.getBusinessModel() : BusinessMode.MANUFACTURER,
                entity.getRegistrationStatus() != null ? entity.getRegistrationStatus() : RegistrationStatus.UNREGISTERED,
                entity.getBusinessStructure(),
                entity.getUdyamStatus() != null ? entity.getUdyamStatus() : ComplianceStatus.NOT_REGISTERED,
                entity.getGstStatus() != null ? entity.getGstStatus() : ComplianceStatus.NOT_REGISTERED,
                entity.getEmployeeCount(),
                entity.getZeroEmployeeMode(),
                entity.getPreferredLanguage(),
                entity.getLocation(),
                entity.getOwnerName(),
                entity.getOwnerRole(),
                entity.getOwnerWeeklyHoursAvailable(),
                entity.getOwnerHoursCommitted(),
                entity.getPrimaryPriority() != null ? entity.getPrimaryPriority() : OwnerPriority.PROFITABILITY,
                entity.getSecondaryPriority() != null ? entity.getSecondaryPriority() : OwnerPriority.REDUCED_WORKLOAD,
                entity.getCashReserveTarget(),
                entity.getOpeningCashBalance(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
