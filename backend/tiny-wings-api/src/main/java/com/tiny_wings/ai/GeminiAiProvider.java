package com.tiny_wings.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tiny_wings.common.exception.ServiceUnavailableException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriUtils;

@Component
public class GeminiAiProvider implements AiProvider {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiProvider.class);
    private static final ObjectMapper ERROR_MAPPER = new ObjectMapper();
    private static final Set<String> BLOCKED_FINISH_REASONS = Set.of(
            "SAFETY",
            "RECITATION",
            "PROHIBITED_CONTENT",
            "BLOCKLIST",
            "SPII"
    );

    private final AiProperties aiProperties;
    private final AiMetricsService aiMetricsService;
    private final RestClient restClient;

    @Autowired
    public GeminiAiProvider(
            AiProperties aiProperties,
            AiMetricsService aiMetricsService,
            RestClient.Builder restClientBuilder
    ) {
        this(aiProperties, aiMetricsService, buildConfiguredClient(aiProperties, restClientBuilder));
    }

    GeminiAiProvider(
            AiProperties aiProperties,
            AiMetricsService aiMetricsService,
            RestClient restClient
    ) {
        this.aiProperties = aiProperties;
        this.aiMetricsService = aiMetricsService;
        this.restClient = restClient;
    }

    private static RestClient buildConfiguredClient(AiProperties aiProperties, RestClient.Builder builder) {
        int timeoutSeconds = Math.max(1, aiProperties.getTimeoutSeconds());
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(Math.min(15, timeoutSeconds)));
        requestFactory.setReadTimeout(Duration.ofSeconds(timeoutSeconds));
        return builder.requestFactory(requestFactory).build();
    }

    @Override
    public String generateReply(AiPromptRequest request) {
        if (!aiProperties.isConfigured()) {
            throw new ServiceUnavailableException("Wings Assistant is not configured for this environment.");
        }
        if (!"gemini".equalsIgnoreCase(aiProperties.getProvider().trim())) {
            throw new ServiceUnavailableException("Configured AI provider is not supported.");
        }

        List<String> candidateModels = buildModelChain(aiProperties.getModel(), aiProperties.getFallbackModels());
        Map<String, Object> payload = buildPayload(request);
        int maxRetries = Math.max(0, Math.min(3, aiProperties.getMaxRetries()));
        long backoffMs = Math.max(50L, Math.min(4000L, aiProperties.getRetryBackoffMs()));
        String correlationId = UUID.randomUUID().toString().substring(0, 8);

        long startedAt = System.nanoTime();
        ServiceUnavailableException lastTransientError = null;

        for (int modelIdx = 0; modelIdx < candidateModels.size(); modelIdx++) {
            String model = candidateModels.get(modelIdx);
            URI endpoint = buildEndpointUri(aiProperties.getBaseUrl(), model);
            boolean hasFallbackRemaining = modelIdx < candidateModels.size() - 1;

            for (int attempt = 0; attempt <= maxRetries; attempt++) {
                try {
                    JsonNode response = restClient.post()
                            .uri(endpoint)
                            .contentType(MediaType.APPLICATION_JSON)
                            .header("x-goog-api-key", aiProperties.getApiKey().trim())
                            .body(payload)
                            .retrieve()
                            .body(JsonNode.class);

                    String reply = extractReplyText(response);
                    long latencyMs = (System.nanoTime() - startedAt) / 1_000_000L;
                    log.info("ai_call correlationId={} provider=gemini model={} modelIndex={} attempt={} status=200 latencyMs={} outcome=success",
                            correlationId, model, modelIdx, attempt + 1, latencyMs);
                    return reply;
                } catch (RestClientResponseException ex) {
                    int status = ex.getStatusCode().value();
                    String errorCategory = extractErrorCategory(ex.getResponseBodyAsString());
                    long latencyMs = (System.nanoTime() - startedAt) / 1_000_000L;
                    boolean transientStatus = status == 429 || status == 502 || status == 503 || status == 504;
                    if (transientStatus && attempt < maxRetries) {
                        aiMetricsService.recordRetry();
                        log.warn("ai_call correlationId={} provider=gemini model={} modelIndex={} attempt={} status={} errorCategory={} latencyMs={} outcome=retry",
                                correlationId, model, modelIdx, attempt + 1, status, errorCategory, latencyMs);
                        sleepBackoff(backoffMs * (attempt + 1));
                        continue;
                    }
                    log.warn("ai_call correlationId={} provider=gemini model={} modelIndex={} attempt={} status={} errorCategory={} latencyMs={} outcome={}",
                            correlationId, model, modelIdx, attempt + 1, status, errorCategory, latencyMs,
                            (transientStatus && hasFallbackRemaining) ? "fallback" : "http_error");
                    ServiceUnavailableException mapped = toUserFriendlyHttpException(status);
                    if (transientStatus && hasFallbackRemaining) {
                        lastTransientError = mapped;
                        break;
                    }
                    throw mapped;
                } catch (ResourceAccessException ex) {
                    long latencyMs = (System.nanoTime() - startedAt) / 1_000_000L;
                    if (attempt < maxRetries) {
                        aiMetricsService.recordRetry();
                        log.warn("ai_call correlationId={} provider=gemini model={} modelIndex={} attempt={} errorCategory={} latencyMs={} outcome=retry",
                                correlationId, model, modelIdx, attempt + 1, ex.getClass().getSimpleName(), latencyMs);
                        sleepBackoff(backoffMs * (attempt + 1));
                        continue;
                    }
                    log.warn("ai_call correlationId={} provider=gemini model={} modelIndex={} attempt={} errorCategory={} latencyMs={} outcome={}",
                            correlationId, model, modelIdx, attempt + 1, ex.getClass().getSimpleName(), latencyMs,
                            hasFallbackRemaining ? "fallback" : "timeout");
                    ServiceUnavailableException timeoutEx = new ServiceUnavailableException(
                            "Wings Assistant timed out while waiting for a response. Please try again.");
                    if (hasFallbackRemaining) {
                        lastTransientError = timeoutEx;
                        break;
                    }
                    throw timeoutEx;
                } catch (ServiceUnavailableException ex) {
                    throw ex;
                } catch (Exception ex) {
                    long latencyMs = (System.nanoTime() - startedAt) / 1_000_000L;
                    log.warn("ai_call correlationId={} provider=gemini model={} modelIndex={} attempt={} errorCategory={} latencyMs={} outcome=unexpected_error",
                            correlationId, model, modelIdx, attempt + 1, ex.getClass().getSimpleName(), latencyMs);
                    throw new ServiceUnavailableException("Wings Assistant is temporarily unavailable.");
                }
            }
        }
        if (lastTransientError != null) {
            throw lastTransientError;
        }
        throw new ServiceUnavailableException("Wings Assistant is temporarily unavailable.");
    }

    static List<String> buildModelChain(String primaryRaw, String fallbacksCsv) {
        LinkedHashSet<String> chain = new LinkedHashSet<>();
        chain.add(normalizeModel(primaryRaw));
        if (fallbacksCsv != null && !fallbacksCsv.isBlank()) {
            Arrays.stream(fallbacksCsv.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isBlank())
                    .map(GeminiAiProvider::normalizeModel)
                    .filter(s -> !s.isBlank() && !"your_supported_model_id".equalsIgnoreCase(s))
                    .forEach(chain::add);
        }
        return new ArrayList<>(chain);
    }

    static String normalizeModel(String rawModel) {
        String trimmed = rawModel.trim();
        if (trimmed.toLowerCase(Locale.ROOT).startsWith("models/")) {
            trimmed = trimmed.substring("models/".length()).trim();
        }
        return trimmed;
    }

    static URI buildEndpointUri(String rawBaseUrl, String normalizedModel) {
        String baseUrl = rawBaseUrl.trim().replaceAll("/+$", "");
        if (baseUrl.toLowerCase(Locale.ROOT).endsWith("/models")) {
            baseUrl = baseUrl.substring(0, baseUrl.length() - "/models".length());
        }
        String encodedModel = UriUtils.encodePathSegment(normalizedModel, StandardCharsets.UTF_8);
        return URI.create(baseUrl + "/models/" + encodedModel + ":generateContent");
    }

    private ServiceUnavailableException toUserFriendlyHttpException(int status) {
        if (status == 429) {
            return new ServiceUnavailableException("Wings Assistant is temporarily busy. Please try again in a moment.");
        }
        if (status == 502 || status == 503 || status == 504) {
            return new ServiceUnavailableException("Wings Assistant is temporarily experiencing high demand. Please try again in a moment.");
        }
        if (status == 401 || status == 403) {
            return new ServiceUnavailableException("Wings Assistant could not authenticate with the AI provider.");
        }
        if (status == 404) {
            return new ServiceUnavailableException("Wings Assistant could not find the configured AI model.");
        }
        return new ServiceUnavailableException("Wings Assistant could not complete the request right now.");
    }

    private String extractErrorCategory(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return "UNKNOWN";
        }
        try {
            JsonNode root = ERROR_MAPPER.readTree(responseBody);
            String status = root.path("error").path("status").asText("");
            if (!status.isBlank()) {
                return status.replaceAll("[^A-Za-z0-9_]", "");
            }
        } catch (Exception ignored) {
            // Do not log raw upstream bodies
        }
        return "UNKNOWN";
    }

    private void sleepBackoff(long delayMs) {
        try {
            Thread.sleep(delayMs);
        } catch (InterruptedException ignored) {
            Thread.currentThread().interrupt();
        }
    }

    private Map<String, Object> buildPayload(AiPromptRequest request) {
        List<Map<String, Object>> contents = new ArrayList<>();
        if (request.history() != null) {
            for (AiHistoryMessage msg : request.history()) {
                contents.add(Map.of(
                        "role", msg.role() == AiRole.ASSISTANT ? "model" : "user",
                        "parts", List.of(Map.of("text", msg.content()))
                ));
            }
        }
        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", request.userMessage()))
        ));

        int maxOutputTokens = Math.max(128, Math.min(4096, aiProperties.getMaxOutputTokens()));

        Map<String, Object> body = new LinkedHashMap<>();
        if (request.systemInstruction() != null && !request.systemInstruction().isBlank()) {
            body.put("systemInstruction", Map.of(
                    "parts", List.of(Map.of("text", request.systemInstruction()))
            ));
        }
        body.put("contents", contents);
        body.put("generationConfig", Map.of(
                "temperature", 0.4,
                "maxOutputTokens", maxOutputTokens
        ));
        return body;
    }

    private String extractReplyText(JsonNode response) {
        if (response == null) {
            throw new ServiceUnavailableException("Wings Assistant returned an empty response.");
        }
        String blockReason = response.path("promptFeedback").path("blockReason").asText("");
        if (!blockReason.isBlank()) {
            throw new ServiceUnavailableException(
                    "Wings Assistant could not respond to that prompt due to safety filtering. Please rephrase your question."
            );
        }
        JsonNode candidates = response.path("candidates");
        if (!candidates.isArray() || candidates.isEmpty()) {
            throw new ServiceUnavailableException("Wings Assistant could not generate a response for that prompt.");
        }
        JsonNode firstCandidate = candidates.get(0);
        String finishReason = firstCandidate.path("finishReason").asText("");
        if (!finishReason.isBlank() && BLOCKED_FINISH_REASONS.contains(finishReason.toUpperCase(Locale.ROOT))) {
            throw new ServiceUnavailableException(
                    "Wings Assistant could not respond to that prompt due to safety filtering. Please rephrase your question."
            );
        }
        JsonNode parts = firstCandidate.path("content").path("parts");
        if (!parts.isArray() || parts.isEmpty()) {
            throw new ServiceUnavailableException("Wings Assistant returned an empty candidate response.");
        }
        StringBuilder sb = new StringBuilder();
        for (JsonNode part : parts) {
            if (part.path("thought").asBoolean(false)) {
                continue;
            }
            String text = part.path("text").asText("");
            if (!text.isBlank()) {
                if (sb.length() > 0) {
                    sb.append("\n");
                }
                sb.append(text.trim());
            }
        }
        String result = sb.toString().trim();
        if (result.isEmpty()) {
            throw new ServiceUnavailableException("Wings Assistant returned a blank response.");
        }
        return result;
    }
}
