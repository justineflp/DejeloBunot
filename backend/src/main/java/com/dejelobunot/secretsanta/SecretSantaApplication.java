package com.dejelobunot.secretsanta;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the Secret Santa application.
 * Component scan is scoped to this package only (com.dejelobunot.secretsanta.*),
 * which prevents any legacy com.dejelo.bunot classes from being picked up.
 */
@SpringBootApplication
public class SecretSantaApplication {
    public static void main(String[] args) {
        SpringApplication.run(SecretSantaApplication.class, args);
    }
}
