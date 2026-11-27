package com.dejelobunot.secretsanta.config;

import com.dejelobunot.secretsanta.entity.Event;
import com.dejelobunot.secretsanta.entity.Family;
import com.dejelobunot.secretsanta.entity.Participant;
import com.dejelobunot.secretsanta.repository.EventRepository;
import com.dejelobunot.secretsanta.repository.FamilyRepository;
import com.dejelobunot.secretsanta.repository.ParticipantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Seeds the initial event and sample families into an empty Supabase/PostgreSQL
 * database when running in the prod profile so Event #1 exists out of the box.
 */
@Slf4j
@Component
@Profile("prod")
@RequiredArgsConstructor
public class ProdDataSeeder implements ApplicationRunner {

    private final EventRepository eventRepository;
    private final FamilyRepository familyRepository;
    private final ParticipantRepository participantRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (eventRepository.count() > 0) {
            return;
        }

        log.info("Database is empty — seeding initial Dejelo Christmas party bunot event...");

        Event event = eventRepository.save(Event.builder()
                .name("Dejelo Christmas party bunot")
                .eventDate(LocalDate.of(2026, 12, 25))
                .budget(new BigDecimal("500.00"))
                .adminPinHash(passwordEncoder.encode("admin123"))
                .drawCompleted(false)
                .build());

        String defaultParticipantPinHash = passwordEncoder.encode("1234");

        seedFamily(event, "Custodio", List.of("bang2", "joanne", "bitoy"), defaultParticipantPinHash);
        seedFamily(event, "Reyes", List.of("ana", "ben", "carlo"), defaultParticipantPinHash);
        seedFamily(event, "Santos", List.of("diana", "edgar"), defaultParticipantPinHash);

        log.info("Seeded initial event (id={}) with 3 sample families.", event.getId());
    }

    private void seedFamily(Event event, String familyName, List<String> memberNames, String pinHash) {
        Family family = familyRepository.save(Family.builder()
                .name(familyName)
                .event(event)
                .build());

        for (String name : memberNames) {
            participantRepository.save(Participant.builder()
                    .name(name)
                    .pinHash(pinHash)
                    .family(family)
                    .event(event)
                    .build());
        }
    }
}
