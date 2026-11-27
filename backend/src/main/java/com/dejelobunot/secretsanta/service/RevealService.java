package com.dejelobunot.secretsanta.service;

import com.dejelobunot.secretsanta.dto.RevealResponse;
import com.dejelobunot.secretsanta.entity.Assignment;
import com.dejelobunot.secretsanta.entity.Participant;
import com.dejelobunot.secretsanta.exception.InvalidPinException;
import com.dejelobunot.secretsanta.exception.ResourceNotFoundException;
import com.dejelobunot.secretsanta.repository.AssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RevealService {

    private final AssignmentRepository assignmentRepository;
    private final ParticipantService participantService;
    private final EventService eventService;
    private final BCryptPasswordEncoder passwordEncoder;

    public RevealResponse reveal(Long eventId, Long participantId, String pin) {
        eventService.findEventOrThrow(eventId);
        Participant participant = participantService.findParticipantOrThrow(participantId);

        if (!passwordEncoder.matches(pin, participant.getPinHash())) {
            throw new InvalidPinException("Invalid PIN");
        }

        Assignment assignment = assignmentRepository
                .findByEventIdAndGiverId(eventId, participantId)
                .orElseThrow(() -> new ResourceNotFoundException("No assignment found. The draw may not have been run yet."));

        Participant receiver = assignment.getReceiver();

        return RevealResponse.builder()
                .giverId(participant.getId())
                .giverName(participant.getName())
                .receiverId(receiver.getId())
                .receiverName(receiver.getName())
                .receiverWishlist(receiver.getWishlist())
                .build();
    }

    public List<RevealResponse> revealAll(Long eventId, String adminPin) {
        eventService.verifyAdminPin(eventId, adminPin);

        List<Assignment> assignments = assignmentRepository.findByEventId(eventId);
        return assignments.stream()
                .map(a -> RevealResponse.builder()
                        .giverId(a.getGiver().getId())
                        .giverName(a.getGiver().getName())
                        .receiverId(a.getReceiver().getId())
                        .receiverName(a.getReceiver().getName())
                        .receiverWishlist(a.getReceiver().getWishlist())
                        .build())
                .collect(Collectors.toList());
    }
}
