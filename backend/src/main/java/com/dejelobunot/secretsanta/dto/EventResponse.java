package com.dejelobunot.secretsanta.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class EventResponse {
    private Long id;
    private String name;
    private LocalDate eventDate;
    private BigDecimal budget;
    private boolean drawCompleted;
    private LocalDateTime createdAt;
}
