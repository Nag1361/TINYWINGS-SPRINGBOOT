package com.tiny_wings.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.tiny_wings.ai.AiProvider.AiHistoryMessage;
import com.tiny_wings.ai.AiProvider.AiPromptRequest;
import com.tiny_wings.common.exception.ServiceUnavailableException;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class GeminiAiProviderTest {

    private AiProperties configuredProps(String baseUrl, String model, int maxRetries) {
        AiProperties props = new AiProperties();
        props.setEnabled(true);
        props.setProvider("gemini");
        props.setApiKey("unit-test-only-key");
        props.setBaseUrl(baseUrl);
        props.setModel(model);
        props.setTimeoutSeconds(10);
        props.setMaxOutputTokens(1500);
        props.setMaxRetries(maxRetries);
        props.setRetryBackoffMs(50);
        return props;
    }

    @Test
    void buildsNormalizedEndpointSendsAuthHeaderAndSkipsThoughtParts() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        AiProperties props = configuredProps(
                "https://generativelanguage.googleapis.com/v1beta/models/",
                "models/gemini-3.8-flash",
                0
        );
        GeminiAiProvider provider = new GeminiAiProvider(props, new AiMetricsService(), builder.build());

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "unit-test-only-key"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andRespond(withSuccess(
                        """
                        {
                          "candidates": [{
                            "finishReason": "STOP",
                            "content": {
                              "parts": [
                                {"text": "internal thought", "thought": true},
                                {"text": "Hello! I am Wings Assistant."}
                              ]
                            }
                          }]
                        }
                        """,
                        MediaType.APPLICATION_JSON
                ));

        String reply = provider.generateReply(new AiPromptRequest(
                "You are Wings Assistant.",
                List.of(new AiHistoryMessage(AiRole.USER, "Hi")),
                "Hello Wings Assistant"
        ));

        assertThat(reply).isEqualTo("Hello! I am Wings Assistant.");
        server.verify();
    }

    @Test
    void retriesTransient503AndSucceeds() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        AiMetricsService metrics = new AiMetricsService();
        GeminiAiProvider provider = new GeminiAiProvider(
                configuredProps("https://generativelanguage.googleapis.com/v1beta", "gemini-3.8-flash", 2),
                metrics,
                builder.build()
        );

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("""
                              {"error":{"code":503,"status":"UNAVAILABLE","message":"High demand"}}
                              """));
        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"))
                .andRespond(withSuccess(
                        """
                        {"candidates":[{"finishReason":"STOP","content":{"parts":[{"text":"Recovered reply"}]}}]}
                        """,
                        MediaType.APPLICATION_JSON
                ));

        String reply = provider.generateReply(new AiPromptRequest("System", List.of(), "Hello"));
        assertThat(reply).isEqualTo("Recovered reply");
        assertThat(metrics.snapshot(new AiProperties()).providerRetries()).isEqualTo(1L);
        server.verify();
    }

    @Test
    void mapsPersistent503ToHighDemandMessage() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        GeminiAiProvider provider = new GeminiAiProvider(
                configuredProps("https://generativelanguage.googleapis.com/v1beta", "gemini-3.8-flash", 0),
                new AiMetricsService(),
                builder.build()
        );

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("""
                              {"error":{"code":503,"status":"UNAVAILABLE","message":"High demand"}}
                              """));

        assertThatThrownBy(() -> provider.generateReply(new AiPromptRequest("System", List.of(), "Hello")))
                .isInstanceOf(ServiceUnavailableException.class)
                .hasMessageContaining("high demand");
        server.verify();
    }

    @Test
    void failsFastOn403AndHandlesSafetyBlock() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        GeminiAiProvider provider = new GeminiAiProvider(
                configuredProps("https://generativelanguage.googleapis.com/v1beta", "gemini-3.8-flash", 2),
                new AiMetricsService(),
                builder.build()
        );

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"))
                .andRespond(withStatus(HttpStatus.FORBIDDEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("""
                              {"error":{"code":403,"status":"PERMISSION_DENIED","message":"Denied"}}
                              """));

        assertThatThrownBy(() -> provider.generateReply(new AiPromptRequest("System", List.of(), "Hello")))
                .isInstanceOf(ServiceUnavailableException.class)
                .hasMessageContaining("authenticate");

        server.reset();
        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"))
                .andRespond(withSuccess(
                        """
                        {"candidates":[{"finishReason":"SAFETY","content":{"parts":[]}}]}
                        """,
                        MediaType.APPLICATION_JSON
                ));

        assertThatThrownBy(() -> provider.generateReply(new AiPromptRequest("System", List.of(), "Hello")))
                .isInstanceOf(ServiceUnavailableException.class)
                .hasMessageContaining("safety filtering");
        server.verify();
    }

    @Test
    void fallsBackToConfiguredFallbackModelAfterPrimary503() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        AiProperties props = configuredProps("https://generativelanguage.googleapis.com/v1beta", "gemini-3.1-flash-lite", 0);
        props.setFallbackModels("backup-model-one");
        GeminiAiProvider provider = new GeminiAiProvider(props, new AiMetricsService(), builder.build());

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("""
                              {"error":{"code":503,"status":"UNAVAILABLE","message":"Overloaded"}}
                              """));
        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/backup-model-one:generateContent"))
                .andRespond(withSuccess(
                        """
                        {"candidates":[{"finishReason":"STOP","content":{"parts":[{"text":"Fallback reply"}]}}]}
                        """,
                        MediaType.APPLICATION_JSON
                ));

        String reply = provider.generateReply(new AiPromptRequest("System", List.of(), "Hello"));
        assertThat(reply).isEqualTo("Fallback reply");
        server.verify();
    }
}
