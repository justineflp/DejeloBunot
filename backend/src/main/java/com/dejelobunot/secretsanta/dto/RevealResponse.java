package com.dejelobunot.secretsanta.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RevealResponse {
    private Long giverId;
    private String giverName;
    private Long receiverId;
    private String receiverName;
    private String receiverWishlist;
}
