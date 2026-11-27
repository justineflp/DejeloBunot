package com.dejelobunot.secretsanta.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateParticipantRequest {
    @NotBlank(message = "Participant name is required")
    private String name;

    @NotBlank(message = "PIN is required")
    private String pin;

    private String wishlist;
}
