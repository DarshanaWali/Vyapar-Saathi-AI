package com.vyaparsaathi.backend.config;

import com.vyaparsaathi.backend.dto.AuthDtos.RegisterRequest;
import com.vyaparsaathi.backend.entity.BusinessEnums.BusinessMode;
import com.vyaparsaathi.backend.entity.BusinessEnums.ComplianceStatus;
import com.vyaparsaathi.backend.entity.BusinessEnums.OwnerPriority;
import com.vyaparsaathi.backend.entity.BusinessEnums.RegistrationStatus;
import com.vyaparsaathi.backend.repository.BusinessProfileRepository;
import com.vyaparsaathi.backend.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DemoSeedConfig {

    private static final Logger log = LoggerFactory.getLogger(DemoSeedConfig.class);

    @Bean
    public ApplicationRunner seedDemoBusinessRunner(
            BusinessProfileRepository businessProfileRepository,
            AuthService authService,
            @Value("${app.demo.seed-enabled:true}") boolean seedEnabled,
            @Value("${app.demo.owner-email:ananya@mittimoti.demo}") String demoEmail,
            @Value("${app.demo.owner-password:DemoPass@2026}") String demoPassword) {
        return args -> {
            if (!seedEnabled || businessProfileRepository.count() > 0) {
                return;
            }
            RegisterRequest demoSeed = new RegisterRequest(
                    "Ananya Sharma",
                    demoEmail,
                    "+91 98230 00001",
                    demoPassword,
                    "Mitti & Moti Studio",
                    "Home-based Handmade Jewellery",
                    BusinessMode.MANUFACTURER,
                    RegistrationStatus.UNREGISTERED,
                    "Unregistered Home-Based Proprietorship",
                    ComplianceStatus.NOT_REGISTERED,
                    ComplianceStatus.NOT_REGISTERED,
                    2,
                    "English",
                    "Pune, Maharashtra",
                    OwnerPriority.PROFITABILITY,
                    OwnerPriority.REDUCED_WORKLOAD,
                    34,
                    true
            );
            authService.register(demoSeed);
            log.info("Seeded demo business 'Mitti & Moti Studio' (Unregistered Manufacturer) with owner {}", demoEmail);
        };
    }
}
