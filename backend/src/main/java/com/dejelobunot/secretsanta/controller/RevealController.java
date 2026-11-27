package com.dejelobunot.secretsanta.controller;

import com.dejelobunot.secretsanta.dto.RevealRequest;
import com.dejelobunot.secretsanta.dto.RevealResponse;
import com.dejelobunot.secretsanta.dto.VerifyAdminRequest;
import com.dejelobunot.secretsanta.service.RevealService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}")
@RequiredArgsConstructor
public class RevealController {

    private final RevealService revealService;

    @PostMapping("/reveal")
    public ResponseEntity<RevealResponse> reveal(
            @PathVariable Long eventId,
            @Valid @RequestBody RevealRequest request) {
        return ResponseEntity.ok(revealService.reveal(eventId, request.getParticipantId(), request.getPin()));
    }

    @PostMapping("/reveal-all")
    public ResponseEntity<List<RevealResponse>> revealAllPost(
            @PathVariable Long eventId,
            @Valid @RequestBody VerifyAdminRequest request) {
        return ResponseEntity.ok(revealService.revealAll(eventId, request.getAdminPin()));
    }

    @GetMapping("/reveal-all")
    public ResponseEntity<List<RevealResponse>> revealAll(
            @PathVariable Long eventId,
            @RequestParam String adminPin) {
        return ResponseEntity.ok(revealService.revealAll(eventId, adminPin));
    }
}
