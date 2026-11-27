package com.dejelobunot.secretsanta.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ParticipantResponse {
    private Long id;
    private String name;
    private String wishlist;
    private Long familyId;
    private String familyName;
    private Long eventId;
}
