package com.dejelobunot.secretsanta.service;

import com.dejelobunot.secretsanta.dto.CreateEventRequest;
import com.dejelobunot.secretsanta.dto.EventResponse;
import com.dejelobunot.secretsanta.dto.UpdateEventRequest;
import com.dejelobunot.secretsanta.entity.Event;
import com.dejelobunot.secretsanta.exception.InvalidPinException;
import com.dejelobunot.secretsanta.exception.ResourceNotFoundException;
import com.dejelobunot.secretsanta.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventService {

    private final EventRepository eventRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public EventResponse getEvent(Long id) {
        Event event = findEventOrThrow(id);
        return toResponse(event);
    }

    @Transactional
    public EventResponse createEvent(CreateEventRequest request) {
        Event event = Event.builder()
                .name(request.getName())
                .eventDate(request.getEventDate())
                .budget(request.getBudget())
                .adminPinHash(passwordEncoder.encode(request.getAdminPin()))
                .drawCompleted(false)
                .build();
        return toResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse updateEvent(Long id, UpdateEventRequest request) {
        Event event = findEventOrThrow(id);
        if (!passwordEncoder.matches(request.getAdminPin(), event.getAdminPinHash())) {
            throw new InvalidPinException("Invalid admin PIN");
        }
        if (request.getName() != null && !request.getName().isBlank()) {
            event.setName(request.getName().trim());
        }
        if (request.getEventDate() != null) {
            event.setEventDate(request.getEventDate());
        }
        if (request.getBudget() != null) {
            event.setBudget(request.getBudget());
        }
        return toResponse(eventRepository.save(event));
    }

    public boolean verifyAdminPin(Long id, String adminPin) {
        Event event = findEventOrThrow(id);
        if (!passwordEncoder.matches(adminPin, event.getAdminPinHash())) {
            throw new InvalidPinException("Invalid admin PIN");
        }
        return true;
    }

    public Event findEventOrThrow(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
    }

    private EventResponse toResponse(Event event) {
        return EventResponse.builder()
                .id(event.getId())
                .name(event.getName())
                .eventDate(event.getEventDate())
                .budget(event.getBudget())
                .drawCompleted(event.isDrawCompleted())
                .createdAt(event.getCreatedAt())
                .build();
    }
}
