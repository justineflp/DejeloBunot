package com.dejelobunot.secretsanta.service;

import com.dejelobunot.secretsanta.entity.Assignment;
import com.dejelobunot.secretsanta.entity.Event;
import com.dejelobunot.secretsanta.entity.Participant;
import com.dejelobunot.secretsanta.exception.DrawAlreadyCompletedException;
import com.dejelobunot.secretsanta.exception.DrawImpossibleException;
import com.dejelobunot.secretsanta.exception.InvalidPinException;
import com.dejelobunot.secretsanta.repository.AssignmentRepository;
import com.dejelobunot.secretsanta.repository.EventRepository;
import com.dejelobunot.secretsanta.repository.ParticipantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class DrawService {

    private final EventRepository eventRepository;
    private final ParticipantRepository participantRepository;
    private final AssignmentRepository assignmentRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Transactional
    public List<Assignment> runDraw(Long eventId, String adminPin) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new com.dejelobunot.secretsanta.exception.ResourceNotFoundException("Event not found: " + eventId));

        if (!passwordEncoder.matches(adminPin, event.getAdminPinHash())) {
            throw new InvalidPinException("Invalid admin PIN");
        }

        if (event.isDrawCompleted()) {
            throw new DrawAlreadyCompletedException("Draw has already been completed for this event");
        }

        List<Participant> participants = participantRepository.findByEventId(eventId);
        if (participants.size() < 2) {
            throw new DrawImpossibleException("Draw is impossible: need at least 2 participants");
        }

        List<Assignment> assignments = performDraw(participants, event);

        assignmentRepository.saveAll(assignments);
        event.setDrawCompleted(true);
        eventRepository.save(event);

        return assignments;
    }

    /**
     * Backtracking draw algorithm ensuring no giver receives from their own family.
     */
    public List<Assignment> performDraw(List<Participant> participants, Event event) {
        List<Participant> shuffled = new ArrayList<>(participants);
        Collections.shuffle(shuffled);

        List<Assignment> result = new ArrayList<>();
        Set<Long> assignedReceivers = new HashSet<>();

        boolean success = backtrack(shuffled, 0, result, assignedReceivers, event);
        if (!success) {
            throw new DrawImpossibleException(
                    "Draw is impossible: one family has more than half the participants, making a valid cross-family assignment impossible.");
        }
        return result;
    }

    private boolean backtrack(List<Participant> givers, int index,
                               List<Assignment> result, Set<Long> assignedReceivers, Event event) {
        if (index == givers.size()) {
            return true;
        }

        Participant giver = givers.get(index);

        // Build shuffled list of possible receivers
        List<Participant> candidates = new ArrayList<>(givers);
        Collections.shuffle(candidates);

        for (Participant receiver : candidates) {
            if (receiver.getId().equals(giver.getId())) continue;
            if (assignedReceivers.contains(receiver.getId())) continue;
            if (receiver.getFamily().getId().equals(giver.getFamily().getId())) continue;

            Assignment assignment = Assignment.builder()
                    .event(event)
                    .giver(giver)
                    .receiver(receiver)
                    .build();
            result.add(assignment);
            assignedReceivers.add(receiver.getId());

            if (backtrack(givers, index + 1, result, assignedReceivers, event)) {
                return true;
            }

            result.remove(result.size() - 1);
            assignedReceivers.remove(receiver.getId());
        }

        return false;
    }

    @Transactional
    public void resetDraw(Long eventId, String adminPin) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new com.dejelobunot.secretsanta.exception.ResourceNotFoundException("Event not found: " + eventId));

        if (!passwordEncoder.matches(adminPin, event.getAdminPinHash())) {
            throw new InvalidPinException("Invalid admin PIN");
        }

        assignmentRepository.deleteByEventId(eventId);
        event.setDrawCompleted(false);
        eventRepository.save(event);
    }
}
