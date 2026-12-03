package com.vyaparsaathi.backend.service.integration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class SimulatedGeminiClientService implements GeminiClientService {

    private final boolean liveEnabled;

    public SimulatedGeminiClientService(
            @Value("${app.integrations.gemini.enabled:false}") boolean liveEnabled) {
        this.liveEnabled = liveEnabled;
    }

    @Override
    public boolean isLiveConfigured() {
        return liveEnabled;
    }

    @Override
    public GeminiExtractionResult extractOrderDraftFromMessage(
            String customerMessage, String businessContext) {
        return new GeminiExtractionResult(
                true,
                "Order Enquiry Draft (Simulated Extraction)",
                "Requires owner review before creating a confirmed order.",
                List.of(),
                "Thank you for your enquiry! The owner will confirm availability and dispatch timeline shortly."
        );
    }

    @Override
    public GeminiInsightResponse answerBusinessQuestion(
            String question, Map<String, Object> authoritativeMetrics) {
        return new GeminiInsightResponse(
                true,
                "Simulated Gemini Decision Summary",
                "Calculated against backend business metrics; live Gemini API synthesis will activate in Phase 3.",
                "Review pending approvals and inventory thresholds before committing rush orders."
        );
    }
}
