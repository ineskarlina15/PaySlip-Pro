package com.example.payroll_service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.service.EmailService;

import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/email")
@Validated
public class EmailController {
    @Autowired
    EmailService emailService;

    @PostMapping("/slip-gaji/{slipGajiId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> kirimEmailSlipGaji(
            @PathVariable("slipGajiId")
            @Positive(message = "Id slip gaji tidak valid")
            Integer slipGajiId
    ) {
        try {
            emailService.kirimEmailSlipGaji(slipGajiId);
            return new ResponseEntity<>(ApiRes.success("Email slip gaji berhasil dikirim", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
