package com.dejelobunot.secretsanta.controller;

import com.dejelobunot.secretsanta.dto.CreateParticipantRequest;
import com.dejelobunot.secretsanta.dto.ParticipantResponse;
import com.dejelobunot.secretsanta.dto.UpdateWishlistRequest;
import com.dejelobunot.secretsanta.service.ParticipantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ParticipantController {

    private final ParticipantService participantService;

    @GetMapping("/api/events/{eventId}/families/{fid}/participants")
    public ResponseEntity<List<ParticipantResponse>> getParticipants(
            @PathVariable Long eventId,
            @PathVariable Long fid) {
        return ResponseEntity.ok(participantService.getParticipantsByFamily(eventId, fid));
    }

    @PostMapping("/api/events/{eventId}/families/{fid}/participants")
    public ResponseEntity<ParticipantResponse> addParticipant(
            @PathVariable Long eventId,
            @PathVariable Long fid,
            @Valid @RequestBody CreateParticipantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(participantService.addParticipant(eventId, fid, request));
    }

    @PutMapping("/api/events/{eventId}/participants/{pid}")
    public ResponseEntity<ParticipantResponse> updateParticipant(
            @PathVariable Long eventId,
            @PathVariable Long pid,
            @Valid @RequestBody CreateParticipantRequest request) {
        return ResponseEntity.ok(participantService.updateParticipant(eventId, pid, request));
    }

    @DeleteMapping("/api/events/{eventId}/participants/{pid}")
    public ResponseEntity<Void> deleteParticipant(
            @PathVariable Long eventId,
            @PathVariable Long pid) {
        participantService.deleteParticipant(eventId, pid);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/events/{eventId}/participants/{pid}/wishlist")
    public ResponseEntity<Void> updateWishlist(
            @PathVariable Long eventId,
            @PathVariable Long pid,
            @Valid @RequestBody UpdateWishlistRequest request) {
        participantService.updateWishlist(eventId, pid, request);
        return ResponseEntity.ok().build();
    }
}
