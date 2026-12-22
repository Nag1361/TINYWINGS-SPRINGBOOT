package com.tiny_wings.ai;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "ai_messages")
public class AiMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "conversation_id", nullable = false)
    private AiConversation conversation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private AiRole role;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "urgent_notice", nullable = false)
    private boolean urgentNotice = false;

    @Column(name = "recommended_product_ids", length = 255)
    private String recommendedProductIds;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public AiConversation getConversation() {
        return conversation;
    }

    public void setConversation(AiConversation conversation) {
        this.conversation = conversation;
    }

    public AiRole getRole() {
        return role;
    }

    public void setRole(AiRole role) {
        this.role = role;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public boolean isUrgentNotice() {
        return urgentNotice;
    }

    public void setUrgentNotice(boolean urgentNotice) {
        this.urgentNotice = urgentNotice;
    }

    public String getRecommendedProductIds() {
        return recommendedProductIds;
    }

    public void setRecommendedProductIds(String recommendedProductIds) {
        this.recommendedProductIds = recommendedProductIds;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
