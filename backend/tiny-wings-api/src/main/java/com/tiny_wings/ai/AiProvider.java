package com.tiny_wings.ai;

import java.util.List;

public interface AiProvider {

    String generateReply(AiPromptRequest request);

    record AiPromptRequest(
            String systemInstruction,
            List<AiHistoryMessage> history,
            String userMessage
    ) {
    }

    record AiHistoryMessage(
            AiRole role,
            String content
    ) {
    }
}
