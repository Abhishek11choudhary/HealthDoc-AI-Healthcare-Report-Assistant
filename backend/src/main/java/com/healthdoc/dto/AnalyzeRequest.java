package com.healthdoc.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
public class AnalyzeRequest {
    @NotBlank @Size(min = 10, max = 100000)
    private String text;
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}