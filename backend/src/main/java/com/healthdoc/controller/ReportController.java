package com.healthdoc.controller;

import com.healthdoc.dto.AnalyzeRequest;
import com.healthdoc.service.AiServiceClient;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "${app.cors.origins}")
public class ReportController {
    private final AiServiceClient ai;
    public ReportController(AiServiceClient ai) { this.ai = ai; }

    @GetMapping("/health")
    public String health() { return "HealthDoc API is running"; }

    @PostMapping("/reports/analyze")
    public Object analyze(@Valid @RequestBody AnalyzeRequest request) {
        return ai.analyze(request);
    }
}