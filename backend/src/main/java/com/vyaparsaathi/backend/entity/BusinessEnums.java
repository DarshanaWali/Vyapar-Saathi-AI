package com.vyaparsaathi.backend.entity;

public class BusinessEnums {

    public enum BusinessMode {
        MANUFACTURER,
        RESELLER
    }

    public enum RegistrationStatus {
        REGISTERED,
        UNREGISTERED,
        NOT_SURE
    }

    public enum ComplianceStatus {
        REGISTERED,
        NOT_REGISTERED,
        NOT_SURE
    }

    public enum OwnerPriority {
        PROFITABILITY,
        STABILITY,
        GROWTH,
        REDUCED_WORKLOAD,
        CASH_PRESERVATION
    }
}
