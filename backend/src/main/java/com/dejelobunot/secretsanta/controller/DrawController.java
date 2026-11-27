package com.dejelobunot.secretsanta.controller;

import com.dejelobunot.secretsanta.dto.DrawRequest;
import com.dejelobunot.secretsanta.dto.RevealResponse;
import com.dejelobunot.secretsanta.entity.Assignment;
import com.dejelobunot.secretsanta.service.DrawService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/events/{eventId}")
@RequiredArgsConstructor
public class DrawController {

    private final DrawService drawService;

    @PostMapping("/draw")
    public ResponseEntity<Map<String, Object>> runDraw(
            @PathVariable Long eventId,
            @Valid @RequestBody DrawRequest request) {
        List<Assignment> assignments = drawService.runDraw(eventId, request.getAdminPin());
        return ResponseEntity.ok(Map.of(
                "message", "Draw completed successfully",
                "count", assignments.size()
        ));
    }

    @PostMapping("/reset-draw")
    public ResponseEntity<Map<String, String>> resetDraw(
            @PathVariable Long eventId,
            @Valid @RequestBody DrawRequest request) {
        drawService.resetDraw(eventId, request.getAdminPin());
        return ResponseEntity.ok(Map.of("message", "Draw has been reset successfully"));
    }
}
