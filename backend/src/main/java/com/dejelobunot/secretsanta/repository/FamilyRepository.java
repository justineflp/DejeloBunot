package com.dejelobunot.secretsanta.repository;

import com.dejelobunot.secretsanta.entity.Family;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FamilyRepository extends JpaRepository<Family, Long> {
    List<Family> findByEventId(Long eventId);
}
