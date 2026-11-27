package com.dejelobunot.secretsanta.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class UpdateEventRequest {

    private String name;

    private LocalDate eventDate;

    @DecimalMin(value = "0.0", inclusive = true, message = "Budget must be non-negative")
    private BigDecimal budget;

    @NotBlank(message = "Admin PIN is required")
    private String adminPin;
}
