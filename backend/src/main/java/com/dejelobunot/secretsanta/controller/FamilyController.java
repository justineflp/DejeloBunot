package com.dejelobunot.secretsanta.controller;

import com.dejelobunot.secretsanta.dto.CreateFamilyRequest;
import com.dejelobunot.secretsanta.dto.FamilyResponse;
import com.dejelobunot.secretsanta.service.FamilyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/families")
@RequiredArgsConstructor
public class FamilyController {

    private final FamilyService familyService;

    @GetMapping
    public ResponseEntity<List<FamilyResponse>> getFamilies(@PathVariable Long eventId) {
        return ResponseEntity.ok(familyService.getFamiliesByEvent(eventId));
    }

    @PostMapping
    public ResponseEntity<FamilyResponse> createFamily(
            @PathVariable Long eventId,
            @Valid @RequestBody CreateFamilyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(familyService.createFamily(eventId, request));
    }

    @PutMapping("/{fid}")
    public ResponseEntity<FamilyResponse> updateFamily(
            @PathVariable Long eventId,
            @PathVariable Long fid,
            @Valid @RequestBody CreateFamilyRequest request) {
        return ResponseEntity.ok(familyService.updateFamily(eventId, fid, request));
    }

    @DeleteMapping("/{fid}")
    public ResponseEntity<Void> deleteFamily(
            @PathVariable Long eventId,
            @PathVariable Long fid) {
        familyService.deleteFamily(eventId, fid);
        return ResponseEntity.noContent().build();
    }
}
