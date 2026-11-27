package com.dejelobunot.secretsanta.controller;

import com.dejelobunot.secretsanta.dto.CreateEventRequest;
import com.dejelobunot.secretsanta.dto.EventResponse;
import com.dejelobunot.secretsanta.dto.UpdateEventRequest;
import com.dejelobunot.secretsanta.dto.VerifyAdminRequest;
import com.dejelobunot.secretsanta.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @GetMapping
    public ResponseEntity<List<EventResponse>> getAllEvents() {
        return ResponseEntity.ok(eventService.getAllEvents());
    }

    @PostMapping
    public ResponseEntity<EventResponse> createEvent(@Valid @RequestBody CreateEventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.createEvent(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventResponse> getEvent(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEvent(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EventResponse> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody UpdateEventRequest request) {
        return ResponseEntity.ok(eventService.updateEvent(id, request));
    }

    @PostMapping("/{id}/verify-admin")
    public ResponseEntity<Map<String, Boolean>> verifyAdmin(
            @PathVariable Long id,
            @Valid @RequestBody VerifyAdminRequest request) {
        boolean valid = eventService.verifyAdminPin(id, request.getAdminPin());
        return ResponseEntity.ok(Map.of("valid", valid));
    }
}
