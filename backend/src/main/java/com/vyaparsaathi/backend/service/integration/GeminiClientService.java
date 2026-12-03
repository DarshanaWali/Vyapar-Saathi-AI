package com.vyaparsaathi.backend.service.integration;

import java.util.List;
import java.util.Map;

/**
 * Contract for server-side Google Gemini integration.
 * Phase 2 provides a clearly marked simulated implementation; Phase 3+ connects live Gemini API
 * using server-side credentials only.
 */
public interface GeminiClientService {

    boolean isLiveConfigured();

    GeminiExtractionResult extractOrderDraftFromMessage(String customerMessage, String businessContext);

    GeminiInsightResponse answerBusinessQuestion(String question, Map<String, Object> authoritativeMetrics);

    record GeminiExtractionResult(
            boolean simulated,
            String detectedIntent,
            String customisationSummary,
            List<String> suggestedItemNames,
            String suggestedReply
    ) {}

    record GeminiInsightResponse(
            boolean simulated,
            String headline,
            String explanation,
            String recommendedNextStep
    ) {}
}
