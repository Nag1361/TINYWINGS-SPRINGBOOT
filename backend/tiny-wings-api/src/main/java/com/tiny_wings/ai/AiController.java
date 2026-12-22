package com.tiny_wings.ai;

import com.tiny_wings.ai.dto.AiDtos.AiConversationDetailResponse;
import com.tiny_wings.ai.dto.AiDtos.AiConversationSummaryResponse;
import com.tiny_wings.ai.dto.AiDtos.AiStatusResponse;
import com.tiny_wings.ai.dto.AiDtos.ChatExchangeResponse;
import com.tiny_wings.ai.dto.AiDtos.ChatRequest;
import com.tiny_wings.ai.dto.AiDtos.CreateConversationRequest;
import com.tiny_wings.common.response.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<AiStatusResponse>> getStatus() {
        return ResponseEntity.ok(ApiResponse.ok(aiService.getStatus()));
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<AiConversationSummaryResponse>>> listConversations() {
        return ResponseEntity.ok(ApiResponse.ok(aiService.listConversations()));
    }

    @PostMapping("/conversations")
    public ResponseEntity<ApiResponse<AiConversationSummaryResponse>> createConversation(
            @Valid @RequestBody(required = false) CreateConversationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Conversation created", aiService.createConversation(request)));
    }

    @GetMapping("/conversations/{id}")
    public ResponseEntity<ApiResponse<AiConversationDetailResponse>> getConversation(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(aiService.getConversation(id)));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<ChatExchangeResponse>> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody ChatRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(aiService.sendMessage(id, request)));
    }

    @DeleteMapping("/conversations/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteConversation(@PathVariable Long id) {
        aiService.deleteConversation(id);
        return ResponseEntity.ok(ApiResponse.ok("Conversation deleted", null));
    }
}
