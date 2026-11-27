package com.dejelobunot.secretsanta.repository;

import com.dejelobunot.secretsanta.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByEventId(Long eventId);
    Optional<Assignment> findByEventIdAndGiverId(Long eventId, Long giverId);
    void deleteByEventId(Long eventId);
}
