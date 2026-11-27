package com.dejelobunot.secretsanta.service;

import com.dejelobunot.secretsanta.dto.CreateFamilyRequest;
import com.dejelobunot.secretsanta.dto.FamilyResponse;
import com.dejelobunot.secretsanta.entity.Event;
import com.dejelobunot.secretsanta.entity.Family;
import com.dejelobunot.secretsanta.exception.ResourceNotFoundException;
import com.dejelobunot.secretsanta.repository.FamilyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FamilyService {

    private final FamilyRepository familyRepository;
    private final EventService eventService;

    public List<FamilyResponse> getFamiliesByEvent(Long eventId) {
        eventService.findEventOrThrow(eventId);
        return familyRepository.findByEventId(eventId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public FamilyResponse createFamily(Long eventId, CreateFamilyRequest request) {
        Event event = eventService.findEventOrThrow(eventId);
        Family family = Family.builder()
                .name(request.getName())
                .event(event)
                .build();
        return toResponse(familyRepository.save(family));
    }

    @Transactional
    public FamilyResponse updateFamily(Long eventId, Long familyId, CreateFamilyRequest request) {
        eventService.findEventOrThrow(eventId);
        Family family = findFamilyOrThrow(familyId);
        family.setName(request.getName());
        return toResponse(familyRepository.save(family));
    }

    @Transactional
    public void deleteFamily(Long eventId, Long familyId) {
        eventService.findEventOrThrow(eventId);
        Family family = findFamilyOrThrow(familyId);
        familyRepository.delete(family);
    }

    public Family findFamilyOrThrow(Long familyId) {
        return familyRepository.findById(familyId)
                .orElseThrow(() -> new ResourceNotFoundException("Family not found with id: " + familyId));
    }

    private FamilyResponse toResponse(Family family) {
        return FamilyResponse.builder()
                .id(family.getId())
                .name(family.getName())
                .eventId(family.getEvent().getId())
                .build();
    }
}
