package com.vyaparsaathi.backend.service.integration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class SimulatedWhatsAppCloudService implements WhatsAppCloudService {

    private final boolean liveEnabled;

    public SimulatedWhatsAppCloudService(
            @Value("${app.integrations.whatsapp.enabled:false}") boolean liveEnabled) {
        this.liveEnabled = liveEnabled;
    }

    @Override
    public boolean isLiveConfigured() {
        return liveEnabled;
    }

    @Override
    public WhatsAppDispatchReceipt queueApprovedReply(
            Long businessId,
            String recipientPhone,
            String approvedMessageText,
            boolean ownerApproved) {
        if (!ownerApproved) {
            return new WhatsAppDispatchReceipt(
                    true,
                    "BLOCKED_AWAITING_OWNER_APPROVAL",
                    null,
                    "Outgoing WhatsApp messages require explicit owner approval."
            );
        }
        return new WhatsAppDispatchReceipt(
                true,
                "SIMULATED_DISPATCHED",
                "wamid.sim." + UUID.randomUUID().toString().substring(0, 8),
                "Meta WhatsApp Cloud API credentials are not configured; simulated delivery recorded."
        );
    }
}
