package com.example.auth_gateway_service.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import jakarta.validation.ConstraintViolationException;

@RestControllerAdvice //Artinya class ini berlaku sebagai handler error untuk semua REST controller.
                      //@RestControllerAdvice digunakan agar class ini bisa menangani exception dari seluruh controller dalam auth service.
public class GlobalExceptionHandler {
    // Method ini menangani error validasi dari request body.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );

        return badRequest("Input tidak valid", errors);
    }

    /*Method ini menangani error validasi pada parameter URL atau path variable. contoh userController */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<?> handleConstraint(ConstraintViolationException ex) {
        Map<String, String> errors = new HashMap<>();

        ex.getConstraintViolations().forEach(error ->
                errors.put(error.getPropertyPath().toString(), error.getMessage())
        );

        return badRequest("Input tidak valid", errors);
    }

    //Method ini menangani jika ada parameter request yang wajib tapi tidak dikirim.
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<?> handleMissingParam(MissingServletRequestParameterException ex) {
        Map<String, String> errors = new HashMap<>();
        errors.put(ex.getParameterName(), "Parameter wajib diisi");

        return badRequest("Input tidak valid", errors);
    }

    // Method ini menangani kalau tipe data parameter tidak sesuai.
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<?> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        Map<String, String> errors = new HashMap<>();
        errors.put(ex.getName(), "Format data tidak valid");

        return badRequest("Input tidak valid", errors);
    }
    
    // Method ini digunakan untuk membuat format response error yang sama.
    private ResponseEntity<?> badRequest(String message, Map<String, String> errors) {
        Map<String, Object> res = new HashMap<>();
        res.put("message", message);
        res.put("status", 400);
        res.put("errors", errors);

        return new ResponseEntity<>(res, HttpStatus.BAD_REQUEST);
    }
}

/*> GlobalExceptionHandler digunakan untuk menangani error validasi
  > secara global di auth service. Dengan @RestControllerAdvice,
  > error dari controller seperti request body tidak valid, parameter
  > kosong, ID tidak valid, atau tipe data salah akan ditangkap dan
  > dikembalikan dalam format JSON yang konsisten dengan status 400
  > Bad Request. */