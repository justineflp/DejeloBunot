package com.dejelobunot.secretsanta.repository;

import com.dejelobunot.secretsanta.entity.Participant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ParticipantRepository extends JpaRepository<Participant, Long> {
    List<Participant> findByFamilyId(Long familyId);
    List<Participant> findByEventId(Long eventId);
}
