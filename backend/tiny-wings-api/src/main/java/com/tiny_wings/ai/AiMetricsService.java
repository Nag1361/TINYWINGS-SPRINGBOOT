package com.tiny_wings.ai;

import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

/**
 * Privacy-preserving in-memory operational counters for Wings AI Assistant.
 * Never records user IDs, parent IDs, conversation content, or child health information.
 */
@Service
public class AiMetricsService {

    private final AtomicLong totalRequests = new AtomicLong();
    private final AtomicLong successfulRequests = new AtomicLong();
    private final AtomicLong providerFailures = new AtomicLong();
    private final AtomicLong providerRetries = new AtomicLong();
    private final AtomicLong rateLimitEvents = new AtomicLong();
    private final AtomicLong urgentNoticesCount = new AtomicLong();

    public void recordRequest() {
        totalRequests.incrementAndGet();
    }

    public void recordSuccess() {
        successfulRequests.incrementAndGet();
    }

    public void recordProviderFailure() {
        providerFailures.incrementAndGet();
    }

    public void recordRetry() {
        providerRetries.incrementAndGet();
    }

    public void recordRateLimit() {
        rateLimitEvents.incrementAndGet();
    }

    public void recordUrgentNotice() {
        urgentNoticesCount.incrementAndGet();
    }

    public AiOperationalStats snapshot(AiProperties properties) {
        return new AiOperationalStats(
                properties.isConfigured(),
                properties.isEnabled(),
                properties.getProvider(),
                properties.hasValidModel(),
                properties.getRateLimitPerMinute(),
                totalRequests.get(),
                successfulRequests.get(),
                providerFailures.get(),
                providerRetries.get(),
                rateLimitEvents.get(),
                urgentNoticesCount.get()
        );
    }

    public void reset() {
        totalRequests.set(0);
        successfulRequests.set(0);
        providerFailures.set(0);
        providerRetries.set(0);
        rateLimitEvents.set(0);
        urgentNoticesCount.set(0);
    }

    public record AiOperationalStats(
            boolean configured,
            boolean enabled,
            String provider,
            boolean modelConfigured,
            int rateLimitPerMinute,
            long totalRequests,
            long successfulRequests,
            long providerFailures,
            long providerRetries,
            long rateLimitEvents,
            long urgentNoticesCount
    ) {
    }
}
