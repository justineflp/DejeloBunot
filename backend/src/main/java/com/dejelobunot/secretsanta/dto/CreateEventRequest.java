package com.dejelobunot.secretsanta.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CreateEventRequest {
    @NotBlank(message = "Event name is required")
    private String name;

    private LocalDate eventDate;

    private BigDecimal budget;

    @NotBlank(message = "Admin PIN is required")
    private String adminPin;
}
