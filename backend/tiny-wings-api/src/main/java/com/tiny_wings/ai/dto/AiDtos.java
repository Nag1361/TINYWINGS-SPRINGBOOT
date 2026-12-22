package com.tiny_wings.ai.dto;

import com.tiny_wings.ai.AiConversation;
import com.tiny_wings.ai.AiMessage;
import com.tiny_wings.ai.AiRole;
import com.tiny_wings.catalog.CuratedProduct;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class AiDtos {

    private AiDtos() {
    }

    public record AiStatusResponse(
            boolean configured,
            boolean aiConsentGiven,
            int maxMessageLength,
            String safetyNotice,
            List<String> supportedLanguages
    ) {
    }

    public record CreateConversationRequest(
            @Size(max = 180, message = "Conversation title must be at most 180 characters")
            String title,
            Boolean includeBabyContext,
            @Size(max = 10, message = "Language code must be at most 10 characters")
            String preferredLanguage,
            Long selectedBabyId
    ) {
    }

    public record ChatRequest(
            @NotBlank(message = "Please enter a question for Wings Assistant")
            String message,
            @Size(max = 10, message = "Language code must be at most 10 characters")
            String preferredLanguage,
            Long selectedBabyId
    ) {
    }

    public record RecommendedProductResponse(
            Long id,
            String slug,
            String title,
            String brandName,
            String ageStageTag,
            String summary,
            String editorialBadge,
            String externalUrl,
            boolean affiliateTagged,
            String categoryName,
            String retailerName,
            String retailerDisclosure
    ) {
        public static RecommendedProductResponse from(CuratedProduct p) {
            return new RecommendedProductResponse(
                    p.getId(),
                    p.getSlug(),
                    p.getTitle(),
                    p.getBrandName(),
                    p.getAgeStageTag(),
                    p.getSummary(),
                    p.getEditorialBadge(),
                    p.getExternalUrl(),
                    p.isAffiliateTagged(),
                    p.getCategory().getName(),
                    p.getRetailer().getName(),
                    p.getRetailer().getAffiliateDisclosure()
            );
        }
    }

    public record AiMessageResponse(
            Long id,
            AiRole role,
            String content,
            boolean urgentNotice,
            Instant createdAt,
            List<RecommendedProductResponse> recommendedProducts
    ) {
        public static AiMessageResponse from(AiMessage message) {
            return from(message, List.of());
        }

        public static AiMessageResponse from(
                AiMessage message,
                List<RecommendedProductResponse> recommendedProducts
        ) {
            return new AiMessageResponse(
                    message.getId(),
                    message.getRole(),
                    message.getContent(),
                    message.isUrgentNotice(),
                    message.getCreatedAt(),
                    recommendedProducts == null ? List.of() : recommendedProducts
            );
        }
    }

    public record AiConversationSummaryResponse(
            Long id,
            String title,
            boolean includeBabyContext,
            String preferredLanguage,
            Long selectedBabyId,
            long messageCount,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static AiConversationSummaryResponse from(AiConversation conversation, long messageCount) {
            return new AiConversationSummaryResponse(
                    conversation.getId(),
                    conversation.getTitle(),
                    conversation.isIncludeBabyContext(),
                    conversation.getPreferredLanguage(),
                    conversation.getSelectedBabyId(),
                    messageCount,
                    conversation.getCreatedAt(),
                    conversation.getUpdatedAt()
            );
        }
    }

    public record AiConversationDetailResponse(
            Long id,
            String title,
            boolean includeBabyContext,
            String preferredLanguage,
            Long selectedBabyId,
            Instant createdAt,
            Instant updatedAt,
            List<AiMessageResponse> messages
    ) {
        public static AiConversationDetailResponse from(
                AiConversation conversation,
                List<AiMessage> messages
        ) {
            return fromResponses(
                    conversation,
                    messages.stream().map(AiMessageResponse::from).toList()
            );
        }

        public static AiConversationDetailResponse fromResponses(
                AiConversation conversation,
                List<AiMessageResponse> messages
        ) {
            return new AiConversationDetailResponse(
                    conversation.getId(),
                    conversation.getTitle(),
                    conversation.isIncludeBabyContext(),
                    conversation.getPreferredLanguage(),
                    conversation.getSelectedBabyId(),
                    conversation.getCreatedAt(),
                    conversation.getUpdatedAt(),
                    messages
            );
        }
    }

    public record ChatExchangeResponse(
            AiConversationSummaryResponse conversation,
            AiMessageResponse userMessage,
            AiMessageResponse assistantMessage
    ) {
    }
}
