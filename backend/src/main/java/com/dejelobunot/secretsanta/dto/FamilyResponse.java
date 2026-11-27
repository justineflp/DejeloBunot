package com.dejelobunot.secretsanta.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class FamilyResponse {
    private Long id;
    private String name;
    private Long eventId;
}
