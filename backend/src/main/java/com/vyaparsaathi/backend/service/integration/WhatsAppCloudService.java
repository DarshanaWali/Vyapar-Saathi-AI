package com.vyaparsaathi.backend.service.integration;

/**
 * Contract for official Meta WhatsApp Cloud API integration.
 * Outgoing messages and extracted order drafts always require explicit owner approval.
 */
public interface WhatsAppCloudService {

    boolean isLiveConfigured();

    WhatsAppDispatchReceipt queueApprovedReply(
            Long businessId,
            String recipientPhone,
            String approvedMessageText,
            boolean ownerApproved
    );

    record WhatsAppDispatchReceipt(
            boolean simulated,
            String status,
            String externalMessageId,
            String note
    ) {}
}
