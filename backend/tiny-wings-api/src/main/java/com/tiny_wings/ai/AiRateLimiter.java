package com.tiny_wings.ai;

import com.tiny_wings.common.exception.TooManyRequestsException;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class AiRateLimiter {

    private final AiProperties aiProperties;
    private final AiMetricsService aiMetricsService;
    private final Map<Long, Deque<Instant>> requestTimestamps = new ConcurrentHashMap<>();

    public AiRateLimiter(AiProperties aiProperties, AiMetricsService aiMetricsService) {
        this.aiProperties = aiProperties;
        this.aiMetricsService = aiMetricsService;
    }

    public void checkAllowed(Long userId) {
        int limit = Math.max(1, aiProperties.getRateLimitPerMinute());
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(60);

        Deque<Instant> timestamps = requestTimestamps.computeIfAbsent(userId, ignored -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                timestamps.removeFirst();
            }
            if (timestamps.size() >= limit) {
                aiMetricsService.recordRateLimit();
                throw new TooManyRequestsException(
                        "You have reached the Wings Assistant request limit. Please wait a minute before sending another question."
                );
            }
            timestamps.addLast(now);
        }
    }

    public void clearAll() {
        requestTimestamps.clear();
    }
}
