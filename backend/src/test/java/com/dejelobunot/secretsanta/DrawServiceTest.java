package com.dejelobunot.secretsanta;

import com.dejelobunot.secretsanta.entity.Assignment;
import com.dejelobunot.secretsanta.entity.Event;
import com.dejelobunot.secretsanta.entity.Family;
import com.dejelobunot.secretsanta.entity.Participant;
import com.dejelobunot.secretsanta.exception.DrawImpossibleException;
import com.dejelobunot.secretsanta.service.DrawService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

class DrawServiceTest {

    private DrawService drawService;

    private Event mockEvent;
    private Family familyA, familyB, familyC;

    @BeforeEach
    void setUp() {
        drawService = new DrawService(null, null, null, null);
        mockEvent = Event.builder().id(1L).name("Test Event").drawCompleted(false)
                .adminPinHash("hashed").build();

        familyA = Family.builder().id(1L).name("Family A").event(mockEvent).build();
        familyB = Family.builder().id(2L).name("Family B").event(mockEvent).build();
        familyC = Family.builder().id(3L).name("Family C").event(mockEvent).build();
    }

    private Participant makeParticipant(long id, String name, Family family) {
        return Participant.builder()
                .id(id).name(name).pinHash("x").family(family).event(mockEvent)
                .build();
    }

    @Test
    void validDraw_threeFamilies_assignmentsAreCrossFamily() {
        List<Participant> participants = List.of(
                makeParticipant(1, "Alice", familyA),
                makeParticipant(2, "Bob", familyA),
                makeParticipant(3, "Carol", familyB),
                makeParticipant(4, "Dave", familyB),
                makeParticipant(5, "Eve", familyC),
                makeParticipant(6, "Frank", familyC)
        );

        List<Assignment> assignments = drawService.performDraw(participants, mockEvent);

        assertEquals(6, assignments.size());

        // No giver assigned as their own receiver
        for (Assignment a : assignments) {
            assertNotEquals(a.getGiver().getId(), a.getReceiver().getId(),
                    "Giver should not give to themselves");
            assertNotEquals(a.getGiver().getFamily().getId(), a.getReceiver().getFamily().getId(),
                    "Giver should not give to same family member");
        }

        // Every participant is a receiver exactly once
        Set<Long> givers = assignments.stream().map(a -> a.getGiver().getId()).collect(Collectors.toSet());
        Set<Long> receivers = assignments.stream().map(a -> a.getReceiver().getId()).collect(Collectors.toSet());
        assertEquals(6, givers.size());
        assertEquals(6, receivers.size());
    }

    @Test
    void validDraw_twoFamilies_equal() {
        List<Participant> participants = List.of(
                makeParticipant(1, "Alice", familyA),
                makeParticipant(2, "Bob", familyA),
                makeParticipant(3, "Carol", familyB),
                makeParticipant(4, "Dave", familyB)
        );

        List<Assignment> assignments = drawService.performDraw(participants, mockEvent);
        assertEquals(4, assignments.size());
        for (Assignment a : assignments) {
            assertNotEquals(a.getGiver().getFamily().getId(), a.getReceiver().getFamily().getId());
        }
    }

    @Test
    void impossibleDraw_oneFamilyMoreThanHalf_throws() {
        // 4 from familyA vs 1 from familyB — impossible
        List<Participant> participants = List.of(
                makeParticipant(1, "Alice", familyA),
                makeParticipant(2, "Bob", familyA),
                makeParticipant(3, "Carol", familyA),
                makeParticipant(4, "Dave", familyA),
                makeParticipant(5, "Eve", familyB)
        );

        DrawImpossibleException ex = assertThrows(DrawImpossibleException.class,
                () -> drawService.performDraw(participants, mockEvent));

        assertTrue(ex.getMessage().contains("impossible"));
    }

    @Test
    void impossibleDraw_singleFamily_throws() {
        List<Participant> participants = List.of(
                makeParticipant(1, "Alice", familyA),
                makeParticipant(2, "Bob", familyA),
                makeParticipant(3, "Carol", familyA)
        );

        assertThrows(DrawImpossibleException.class,
                () -> drawService.performDraw(participants, mockEvent));
    }

    @Test
    void edgeCase_exactlyHalf_isPossible() {
        // 3 in familyA, 3 in familyB — exactly 50% each, should work
        List<Participant> participants = List.of(
                makeParticipant(1, "A1", familyA),
                makeParticipant(2, "A2", familyA),
                makeParticipant(3, "A3", familyA),
                makeParticipant(4, "B1", familyB),
                makeParticipant(5, "B2", familyB),
                makeParticipant(6, "B3", familyB)
        );

        List<Assignment> assignments = drawService.performDraw(participants, mockEvent);
        assertEquals(6, assignments.size());
        for (Assignment a : assignments) {
            assertNotEquals(a.getGiver().getFamily().getId(), a.getReceiver().getFamily().getId());
        }
    }

    @Test
    void edgeCase_twoParticipantsDifferentFamilies() {
        List<Participant> participants = List.of(
                makeParticipant(1, "Alice", familyA),
                makeParticipant(2, "Bob", familyB)
        );

        List<Assignment> assignments = drawService.performDraw(participants, mockEvent);
        assertEquals(2, assignments.size());
        for (Assignment a : assignments) {
            assertNotEquals(a.getGiver().getFamily().getId(), a.getReceiver().getFamily().getId());
        }
    }
}
