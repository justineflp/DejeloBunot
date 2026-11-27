package com.dejelobunot.secretsanta.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VerifyAdminRequest {
    @NotBlank(message = "Admin PIN is required")
    private String adminPin;
}
