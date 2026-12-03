package com.vyaparsaathi.backend.controller;

import com.vyaparsaathi.backend.config.AuthenticatedOwnerPrincipal;
import com.vyaparsaathi.backend.dto.BusinessProfileDtos.BusinessProfileRequest;
import com.vyaparsaathi.backend.dto.BusinessProfileDtos.BusinessProfileResponse;
import com.vyaparsaathi.backend.exception.UnauthorizedException;
import com.vyaparsaathi.backend.service.BusinessProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/business/profile")
public class BusinessProfileController {

    private final BusinessProfileService businessProfileService;

    public BusinessProfileController(BusinessProfileService businessProfileService) {
        this.businessProfileService = businessProfileService;
    }

    @GetMapping
    public ResponseEntity<BusinessProfileResponse> retrieveOwnProfile(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return ResponseEntity.ok(
                businessProfileService.getProfileForBusiness(principal.businessId())
        );
    }

    @PutMapping
    public ResponseEntity<BusinessProfileResponse> updateOwnProfile(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal,
            @Valid @RequestBody BusinessProfileRequest request) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return ResponseEntity.ok(
                businessProfileService.updateProfileForBusiness(principal.businessId(), request)
        );
    }
}
