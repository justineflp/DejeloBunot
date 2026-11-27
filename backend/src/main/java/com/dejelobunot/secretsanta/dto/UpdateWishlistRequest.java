package com.dejelobunot.secretsanta.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateWishlistRequest {
    @NotNull(message = "Participant ID is required")
    private Long participantId;

    @NotBlank(message = "PIN is required")
    private String pin;

    private String wishlist;
}
