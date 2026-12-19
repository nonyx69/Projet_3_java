package com.equipit.exception;

import jakarta.persistence.EntityNotFoundException;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.NoSuchElementException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler({EntityNotFoundException.class, NoSuchElementException.class})
    public ProblemDetail handleNotFound(RuntimeException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND,
                fallback(ex.getMessage(), "Équipement introuvable.")
        );
        pd.setTitle("Ressource introuvable");
        pd.setType(URI.create("https://equipit.local/errors/not-found"));
        return pd;
    }

    @ExceptionHandler({IllegalStateException.class, IllegalArgumentException.class})
    public ProblemDetail handleBadRequest(RuntimeException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                fallback(ex.getMessage(), "Requête invalide.")
        );
        pd.setTitle("Requête invalide");
        pd.setType(URI.create("https://equipit.local/errors/bad-request"));
        return pd;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(err -> errors.put(err.getField(), err.getDefaultMessage()));

        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                "Un ou plusieurs champs sont invalides."
        );
        pd.setTitle("Erreur de validation");
        pd.setProperty("errors", errors);
        return pd;
    }

    private String fallback(String msg, String defaultMsg) {
        return (msg != null && !msg.isBlank()) ? msg : defaultMsg;
    }
}