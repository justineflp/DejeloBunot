package com.dejelobunot.secretsanta;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class EventControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void createEvent_success() throws Exception {
        Map<String, Object> body = Map.of(
                "name", "Test Christmas Party",
                "eventDate", "2026-12-25",
                "budget", 500,
                "adminPin", "secret123"
        );

        mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Test Christmas Party"))
                .andExpect(jsonPath("$.drawCompleted").value(false))
                .andExpect(jsonPath("$.id").exists());
    }

    @Test
    void createEvent_missingName_returns400() throws Exception {
        Map<String, Object> body = Map.of("adminPin", "secret123");

        mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getEvent_notFound_returns404() throws Exception {
        mockMvc.perform(get("/api/events/99999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void verifyAdmin_validPin_returnsTrue() throws Exception {
        // First create an event
        Map<String, Object> createBody = Map.of(
                "name", "Event for Admin Test",
                "adminPin", "myPin456"
        );

        MvcResult result = mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createBody)))
                .andExpect(status().isCreated())
                .andReturn();

        Map<?, ?> created = objectMapper.readValue(result.getResponse().getContentAsString(), Map.class);
        int eventId = (int) created.get("id");

        // Verify admin
        Map<String, String> verifyBody = Map.of("adminPin", "myPin456");
        mockMvc.perform(post("/api/events/" + eventId + "/verify-admin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true));
    }

    @Test
    void verifyAdmin_invalidPin_returns401() throws Exception {
        Map<String, Object> createBody = Map.of(
                "name", "Event for Admin Test 2",
                "adminPin", "correctPin"
        );

        MvcResult result = mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createBody)))
                .andExpect(status().isCreated())
                .andReturn();

        Map<?, ?> created = objectMapper.readValue(result.getResponse().getContentAsString(), Map.class);
        int eventId = (int) created.get("id");

        Map<String, String> verifyBody = Map.of("adminPin", "wrongPin");
        mockMvc.perform(post("/api/events/" + eventId + "/verify-admin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyBody)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void fullFlow_createEventFamilyParticipantsDrawReveal() throws Exception {
        // 1. Create event
        Map<String, Object> createEvent = Map.of(
                "name", "Integration Test Party",
                "adminPin", "admin999"
        );
        MvcResult evtResult = mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createEvent)))
                .andExpect(status().isCreated())
                .andReturn();
        Map<?, ?> evt = objectMapper.readValue(evtResult.getResponse().getContentAsString(), Map.class);
        int eventId = (int) evt.get("id");

        // 2. Create families
        int familyA = createFamily(eventId, "Alpha");
        int familyB = createFamily(eventId, "Beta");

        // 3. Add participants (at least 2 in each family)
        int p1 = addParticipant(eventId, familyA, "Alice", "1234");
        int p2 = addParticipant(eventId, familyA, "Aaron", "1234");
        int p3 = addParticipant(eventId, familyB, "Bob", "5678");
        int p4 = addParticipant(eventId, familyB, "Betty", "5678");

        // 4. Run draw
        Map<String, String> drawBody = Map.of("adminPin", "admin999");
        mockMvc.perform(post("/api/events/" + eventId + "/draw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(drawBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Draw completed successfully"))
                .andExpect(jsonPath("$.count").value(4));

        // 5. Reveal for participant p1 (Alice)
        Map<String, Object> revealBody = Map.of("participantId", p1, "pin", "1234");
        mockMvc.perform(post("/api/events/" + eventId + "/reveal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(revealBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.giverName").value("Alice"))
                .andExpect(jsonPath("$.receiverName").exists());

        // 6. Duplicate draw should return 409
        mockMvc.perform(post("/api/events/" + eventId + "/draw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(drawBody)))
                .andExpect(status().isConflict());

        // 7. Reset draw
        mockMvc.perform(post("/api/events/" + eventId + "/reset-draw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(drawBody)))
                .andExpect(status().isOk());

        // 8. Event should no longer be drawn
        mockMvc.perform(get("/api/events/" + eventId))
                .andExpect(jsonPath("$.drawCompleted").value(false));
    }

    @Test
    void impossibleDraw_oneFamilyOnly_returns422() throws Exception {
        Map<String, Object> createEvent = Map.of("name", "Impossible Event", "adminPin", "pin1");
        MvcResult evtResult = mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createEvent)))
                .andExpect(status().isCreated())
                .andReturn();
        Map<?, ?> evt = objectMapper.readValue(evtResult.getResponse().getContentAsString(), Map.class);
        int eventId = (int) evt.get("id");

        int familyOnly = createFamily(eventId, "OnlyFamily");
        addParticipant(eventId, familyOnly, "Person1", "1111");
        addParticipant(eventId, familyOnly, "Person2", "2222");
        addParticipant(eventId, familyOnly, "Person3", "3333");

        Map<String, String> drawBody = Map.of("adminPin", "pin1");
        mockMvc.perform(post("/api/events/" + eventId + "/draw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(drawBody)))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void updateEvent_validPinUpdatesDateAndBudget_invalidPinReturns401() throws Exception {
        Map<String, Object> createBody = Map.of(
                "name", "Editable Party",
                "eventDate", "2026-12-25",
                "budget", 500,
                "adminPin", "editPin"
        );
        MvcResult evtResult = mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createBody)))
                .andExpect(status().isCreated())
                .andReturn();
        Map<?, ?> evt = objectMapper.readValue(evtResult.getResponse().getContentAsString(), Map.class);
        int eventId = (int) evt.get("id");

        Map<String, Object> updateBody = Map.of(
                "eventDate", "2026-12-20",
                "budget", 1000,
                "adminPin", "editPin"
        );
        mockMvc.perform(put("/api/events/" + eventId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.eventDate").value("2026-12-20"))
                .andExpect(jsonPath("$.budget").value(1000));

        Map<String, Object> badPinBody = Map.of(
                "eventDate", "2026-12-21",
                "budget", 2000,
                "adminPin", "wrongPin"
        );
        mockMvc.perform(put("/api/events/" + eventId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badPinBody)))
                .andExpect(status().isUnauthorized());
    }

    // Helper methods
    private int createFamily(int eventId, String name) throws Exception {
        Map<String, String> body = Map.of("name", name);
        MvcResult result = mockMvc.perform(post("/api/events/" + eventId + "/families")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andReturn();
        Map<?, ?> resp = objectMapper.readValue(result.getResponse().getContentAsString(), Map.class);
        return (int) resp.get("id");
    }

    private int addParticipant(int eventId, int familyId, String name, String pin) throws Exception {
        Map<String, String> body = Map.of("name", name, "pin", pin);
        MvcResult result = mockMvc.perform(post("/api/events/" + eventId + "/families/" + familyId + "/participants")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andReturn();
        Map<?, ?> resp = objectMapper.readValue(result.getResponse().getContentAsString(), Map.class);
        return (int) resp.get("id");
    }
}
