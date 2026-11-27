package com.dejelobunot.secretsanta.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateFamilyRequest {
    @NotBlank(message = "Family name is required")
    private String name;
}
