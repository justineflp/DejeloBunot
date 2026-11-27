-- =============================================================
-- Seed data for dev profile (H2 in-memory)
-- BCrypt hash of "admin123" (strength 10)
-- =============================================================

-- Event: Dejelo Christmas party bunot
INSERT INTO events (name, event_date, budget, admin_pin_hash, draw_completed, created_at)
VALUES (
    'Dejelo Christmas party bunot',
    '2026-12-25',
    500.00,
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq',
    false,
    CURRENT_TIMESTAMP
);

-- Family: Custodio (event_id = 1)
INSERT INTO families (name, event_id) VALUES ('Custodio', 1);
-- Family: Reyes (event_id = 1)
INSERT INTO families (name, event_id) VALUES ('Reyes', 1);
-- Family: Santos (event_id = 1)
INSERT INTO families (name, event_id) VALUES ('Santos', 1);

-- Custodio participants (family_id = 1)
-- BCrypt hashes of "1111", "2222", "3333" etc (placeholder PINs)
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('bang2', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 1, 1);
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('joanne', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 1, 1);
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('bitoy', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 1, 1);

-- Reyes participants (family_id = 2)
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('ana', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 2, 1);
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('ben', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 2, 1);
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('carlo', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 2, 1);

-- Santos participants (family_id = 3)
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('diana', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 3, 1);
INSERT INTO participants (name, pin_hash, wishlist, family_id, event_id)
VALUES ('edgar', '$2a$10$slh8P4R/N9JmQc9q3wnY7.B7y5D/.7WoTQa0C65o4jvFh0sMo9bYm', NULL, 3, 1);
