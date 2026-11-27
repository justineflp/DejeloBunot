package com.dejelobunot.secretsanta.service;

import com.dejelobunot.secretsanta.dto.CreateParticipantRequest;
import com.dejelobunot.secretsanta.dto.ParticipantResponse;
import com.dejelobunot.secretsanta.dto.UpdateWishlistRequest;
import com.dejelobunot.secretsanta.entity.Event;
import com.dejelobunot.secretsanta.entity.Family;
import com.dejelobunot.secretsanta.entity.Participant;
import com.dejelobunot.secretsanta.exception.InvalidPinException;
import com.dejelobunot.secretsanta.exception.ResourceNotFoundException;
import com.dejelobunot.secretsanta.repository.ParticipantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ParticipantService {

    private final ParticipantRepository participantRepository;
    private final FamilyService familyService;
    private final EventService eventService;
    private final BCryptPasswordEncoder passwordEncoder;

    public List<ParticipantResponse> getParticipantsByFamily(Long eventId, Long familyId) {
        eventService.findEventOrThrow(eventId);
        familyService.findFamilyOrThrow(familyId);
        return participantRepository.findByFamilyId(familyId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ParticipantResponse> getAllParticipantsByEvent(Long eventId) {
        eventService.findEventOrThrow(eventId);
        return participantRepository.findByEventId(eventId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ParticipantResponse addParticipant(Long eventId, Long familyId, CreateParticipantRequest request) {
        Event event = eventService.findEventOrThrow(eventId);
        Family family = familyService.findFamilyOrThrow(familyId);
        Participant participant = Participant.builder()
                .name(request.getName())
                .pinHash(passwordEncoder.encode(request.getPin()))
                .wishlist(request.getWishlist())
                .family(family)
                .event(event)
                .build();
        return toResponse(participantRepository.save(participant));
    }

    @Transactional
    public ParticipantResponse updateParticipant(Long eventId, Long participantId, CreateParticipantRequest request) {
        eventService.findEventOrThrow(eventId);
        Participant participant = findParticipantOrThrow(participantId);
        participant.setName(request.getName());
        if (request.getPin() != null && !request.getPin().isBlank()) {
            participant.setPinHash(passwordEncoder.encode(request.getPin()));
        }
        if (request.getWishlist() != null) {
            participant.setWishlist(request.getWishlist());
        }
        return toResponse(participantRepository.save(participant));
    }

    @Transactional
    public void deleteParticipant(Long eventId, Long participantId) {
        eventService.findEventOrThrow(eventId);
        Participant participant = findParticipantOrThrow(participantId);
        participantRepository.delete(participant);
    }

    @Transactional
    public void updateWishlist(Long eventId, Long participantId, UpdateWishlistRequest request) {
        eventService.findEventOrThrow(eventId);
        Participant participant = findParticipantOrThrow(participantId);
        // Verify it's the right participant and pin matches
        if (!participant.getId().equals(request.getParticipantId())) {
            throw new InvalidPinException("Participant ID mismatch");
        }
        if (!passwordEncoder.matches(request.getPin(), participant.getPinHash())) {
            throw new InvalidPinException("Invalid PIN");
        }
        participant.setWishlist(request.getWishlist());
        participantRepository.save(participant);
    }

    public Participant findParticipantOrThrow(Long participantId) {
        return participantRepository.findById(participantId)
                .orElseThrow(() -> new ResourceNotFoundException("Participant not found with id: " + participantId));
    }

    public ParticipantResponse toResponse(Participant participant) {
        return ParticipantResponse.builder()
                .id(participant.getId())
                .name(participant.getName())
                .wishlist(participant.getWishlist())
                .familyId(participant.getFamily().getId())
                .familyName(participant.getFamily().getName())
                .eventId(participant.getEvent().getId())
                .build();
    }
}
