package com.dejelobunot.secretsanta.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DrawAlreadyCompletedException extends RuntimeException {
    public DrawAlreadyCompletedException(String message) {
        super(message);
    }
}
