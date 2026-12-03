package com.vyaparsaathi.backend.service;

import com.vyaparsaathi.backend.dto.AuthDtos.AuthResponse;
import com.vyaparsaathi.backend.dto.AuthDtos.LoginRequest;
import com.vyaparsaathi.backend.dto.AuthDtos.OwnerSummary;
import com.vyaparsaathi.backend.dto.AuthDtos.RegisterRequest;
import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import com.vyaparsaathi.backend.entity.BusinessEnums.ComplianceStatus;
import com.vyaparsaathi.backend.entity.BusinessEnums.OwnerPriority;
import com.vyaparsaathi.backend.entity.BusinessEnums.RegistrationStatus;
import com.vyaparsaathi.backend.entity.BusinessProfile;
import com.vyaparsaathi.backend.entity.OwnerUser;
import com.vyaparsaathi.backend.entity.Product;
import com.vyaparsaathi.backend.entity.RawMaterial;
import com.vyaparsaathi.backend.exception.BusinessConflictException;
import com.vyaparsaathi.backend.exception.UnauthorizedException;
import com.vyaparsaathi.backend.repository.BusinessProfileRepository;
import com.vyaparsaathi.backend.repository.OwnerUserRepository;
import com.vyaparsaathi.backend.repository.ProductRepository;
import com.vyaparsaathi.backend.repository.RawMaterialRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class AuthService {

    private final OwnerUserRepository ownerUserRepository;
    private final BusinessProfileRepository businessProfileRepository;
    private final ProductRepository productRepository;
    private final RawMaterialRepository rawMaterialRepository;
    private final BusinessProfileService businessProfileService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            OwnerUserRepository ownerUserRepository,
            BusinessProfileRepository businessProfileRepository,
            ProductRepository productRepository,
            RawMaterialRepository rawMaterialRepository,
            BusinessProfileService businessProfileService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.ownerUserRepository = ownerUserRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.productRepository = productRepository;
        this.rawMaterialRepository = rawMaterialRepository;
        this.businessProfileService = businessProfileService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (ownerUserRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessConflictException("An owner account with this email already exists");
        }

        BusinessProfile business = new BusinessProfile();
        business.setBusinessName(req.businessName().trim());
        business.setTagline("Handmade Clay, Pearl & Custom Jewellery");
        business.setBusinessCategory(
                req.businessCategory() != null && !req.businessCategory().isBlank()
                        ? req.businessCategory().trim()
                        : "Home-based Handmade Jewellery"
        );
        business.setBusinessModel(req.businessModel() != null ? req.businessModel() : BusinessMode.MANUFACTURER);
        business.setRegistrationStatus(
                req.registrationStatus() != null ? req.registrationStatus() : RegistrationStatus.UNREGISTERED
        );
        business.setBusinessStructure(
                req.businessStructure() != null && !req.businessStructure().isBlank()
                        ? req.businessStructure().trim()
                        : "Unregistered Home-Based Proprietorship"
        );
        business.setUdyamStatus(
                req.udyamStatus() != null ? req.udyamStatus() : ComplianceStatus.NOT_REGISTERED
        );
        business.setGstStatus(
                req.gstStatus() != null ? req.gstStatus() : ComplianceStatus.NOT_REGISTERED
        );
        int empCount = req.employeeCount() != null ? req.employeeCount() : 0;
        business.setEmployeeCount(empCount);
        business.setZeroEmployeeMode(empCount == 0);
        business.setPreferredLanguage(
                req.preferredLanguage() != null && !req.preferredLanguage().isBlank()
                        ? req.preferredLanguage().trim()
                        : "English"
        );
        business.setLocation(
                req.location() != null && !req.location().isBlank()
                        ? req.location().trim()
                        : "Pune, Maharashtra"
        );
        business.setOwnerName(req.fullName().trim());
        business.setOwnerRole("Founder & Lead Maker");
        business.setOwnerWeeklyHoursAvailable(
                req.ownerWeeklyHoursAvailable() != null ? req.ownerWeeklyHoursAvailable() : 34
        );
        business.setOwnerHoursCommitted(0);
        business.setPrimaryPriority(
                req.primaryPriority() != null ? req.primaryPriority() : OwnerPriority.PROFITABILITY
        );
        business.setSecondaryPriority(
                req.secondaryPriority() != null ? req.secondaryPriority() : OwnerPriority.REDUCED_WORKLOAD
        );
        business.setCashReserveTarget(new BigDecimal("35000.00"));
        business.setOpeningCashBalance(new BigDecimal("38500.00"));

        BusinessProfile savedBusiness = businessProfileRepository.save(business);

        OwnerUser owner = new OwnerUser();
        owner.setBusiness(savedBusiness);
        owner.setFullName(req.fullName().trim());
        owner.setEmail(normalizedEmail);
        owner.setPhone(req.phone() != null ? req.phone().trim() : null);
        owner.setPasswordHash(passwordEncoder.encode(req.password()));
        owner.setRole("OWNER");
        owner.setActive(true);

        OwnerUser savedOwner = ownerUserRepository.save(owner);

        if (Boolean.TRUE.equals(req.seedSampleCatalogue())) {
            seedStarterJewelleryCatalogue(savedBusiness);
        }

        return buildAuthResponse(savedOwner, savedBusiness);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        OwnerUser owner = ownerUserRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!Boolean.TRUE.equals(owner.getActive())) {
            throw new UnauthorizedException("Owner account is inactive");
        }
        if (!passwordEncoder.matches(req.password(), owner.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        return buildAuthResponse(owner, owner.getBusiness());
    }

    @Transactional(readOnly = true)
    public AuthResponse currentSession(Long userId) {
        OwnerUser owner = ownerUserRepository.findWithBusinessById(userId)
                .orElseThrow(() -> new UnauthorizedException("Authenticated owner not found"));
        return new AuthResponse(
                null,
                "Bearer",
                jwtService.getExpirationMs(),
                toOwnerSummary(owner),
                businessProfileService.toResponse(owner.getBusiness())
        );
    }

    private AuthResponse buildAuthResponse(OwnerUser owner, BusinessProfile business) {
        String token = jwtService.generateToken(owner);
        return new AuthResponse(
                token,
                "Bearer",
                jwtService.getExpirationMs(),
                toOwnerSummary(owner),
                businessProfileService.toResponse(business)
        );
    }

    private OwnerSummary toOwnerSummary(OwnerUser owner) {
        return new OwnerSummary(
                owner.getId(),
                owner.getBusiness().getId(),
                owner.getFullName(),
                owner.getEmail(),
                owner.getPhone(),
                owner.getRole()
        );
    }

    private void seedStarterJewelleryCatalogue(BusinessProfile business) {
        List<Product> products = List.of(
                createProduct(business, "MM-EAR-01", "Handmade Clay Earrings (Peacock & Terracotta)",
                        "Earrings", "Hand-sculpted polymer clay drop earrings with brass hooks.",
                        "650.00", "185.00", 18, 4, 10, 40, false, 42),
                createProduct(business, "MM-BRC-02", "Beaded Pastel Bracelet Trio",
                        "Bracelets", "Hand-strung glass seed bead stack with brass lobster clasp.",
                        "480.00", "145.00", 9, 5, 10, 35, false, 34),
                createProduct(business, "MM-NCK-03", "Freshwater Pearl Minimalist Necklace",
                        "Necklaces", "Hand-knotted freshwater pearl choker with brass chain extender.",
                        "1450.00", "540.00", 5, 3, 6, 75, false, 19),
                createProduct(business, "MM-CHM-04", "Customised Charm Bracelet",
                        "Custom Jewellery", "Personalised initial and motif charm bracelet made to order.",
                        "890.00", "295.00", 6, 6, 8, 60, false, 28),
                createProduct(business, "MM-GFT-05", "Handmade Jewellery Gift Set (Earrings + Necklace)",
                        "Gift Sets", "Curated festive gift box pairing clay earrings with pearl necklace.",
                        "1850.00", "635.00", 11, 2, 5, 95, false, 15),
                createProduct(business, "MM-EAR-06", "Boho Sculpted Clay Jhumkas (Mustard Sand)",
                        "Earrings", "Lightweight textured clay jhumkas finished in warm matte glaze.",
                        "720.00", "230.00", 24, 0, 8, 50, true, 4)
        );
        productRepository.saveAll(products);

        List<RawMaterial> materials = List.of(
                createMaterial(business, "Glass & Seed Beads (4mm Pastel Mix)", "Beads & Pearls", "grams", "140.00", "200.00", "2.20"),
                createMaterial(business, "Freshwater Pearls (6mm Ivory Grade-A)", "Beads & Pearls", "pcs", "85.00", "120.00", "18.00"),
                createMaterial(business, "Polymer Clay (Terracotta & Peacock Blocks)", "Clay & Base", "blocks", "18.00", "10.00", "145.00"),
                createMaterial(business, "Custom Initial & Motif Charms", "Findings & Hardware", "pcs", "22.00", "50.00", "34.00"),
                createMaterial(business, "Rigid Kraft Packaging Boxes", "Packaging & Labels", "boxes", "34.00", "40.00", "42.00")
        );
        rawMaterialRepository.saveAll(materials);
    }

    private Product createProduct(
            BusinessProfile business,
            String sku,
            String name,
            String category,
            String description,
            String sellingPrice,
            String estimatedUnitCost,
            int stockQty,
            int reservedQty,
            int reorderPoint,
            int productionMins,
            boolean slowMoving,
            int sold30d) {
        Product p = new Product();
        p.setBusiness(business);
        p.setSku(sku);
        p.setName(name);
        p.setCategory(category);
        p.setDescription(description);
        p.setSellingPrice(new BigDecimal(sellingPrice));
        p.setEstimatedUnitCost(new BigDecimal(estimatedUnitCost));
        p.setStockQty(stockQty);
        p.setReservedQty(reservedQty);
        p.setReorderPoint(reorderPoint);
        p.setProductionTimeMins(productionMins);
        p.setSlowMoving(slowMoving);
        p.setUnitsSoldLast30Days(sold30d);
        p.setCustomisable(true);
        p.setMode(business.getBusinessModel());
        return p;
    }

    private RawMaterial createMaterial(
            BusinessProfile business,
            String name,
            String category,
            String unit,
            String stockQty,
            String reorderPoint,
            String unitCost) {
        RawMaterial m = new RawMaterial();
        m.setBusiness(business);
        m.setName(name);
        m.setCategory(category);
        m.setUnit(unit);
        m.setStockQty(new BigDecimal(stockQty));
        m.setReorderPoint(new BigDecimal(reorderPoint));
        m.setUnitCost(new BigDecimal(unitCost));
        m.setLastUpdated(LocalDate.now());
        return m;
    }
}
