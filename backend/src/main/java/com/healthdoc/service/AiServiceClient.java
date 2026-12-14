package com.healthdoc.service;

import com.healthdoc.dto.AnalyzeRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AiServiceClient {
    private final RestClient client;
    public AiServiceClient(@Value("${ai.service.url}") String baseUrl) {
        this.client = RestClient.builder().baseUrl(baseUrl).build();
    }
    public Object analyze(AnalyzeRequest request) {
        return client.post().uri("/analyze")
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve().body(Object.class);
    }
}