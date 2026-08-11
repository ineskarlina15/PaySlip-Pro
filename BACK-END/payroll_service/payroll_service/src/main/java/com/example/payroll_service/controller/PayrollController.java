package com.example.payroll_service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.payroll_service.payload.req.PayrollReq;
import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.payload.res.PayrollRes;
import com.example.payroll_service.service.PayrollService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/payroll")
@Validated
public class PayrollController {
    @Autowired
    PayrollService payrollService;

    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> generatePayroll(@Valid @RequestBody PayrollReq payload) {
        try {

            PayrollRes result = payrollService.generatePayroll(payload);

            return new ResponseEntity<>(ApiRes.success("Payroll berhasil digenerate", result), HttpStatus.OK);

        } catch (Exception e) {

            if (isConflict(e)) {
                return new ResponseEntity<>
                (ApiRes.error(e.getMessage()), HttpStatus.CONFLICT);
            }

            return new ResponseEntity<>
            (ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private boolean isConflict(Exception e) {
        String message = e.getMessage();
        if (message == null) {
            return false;
        }

        String lowerMessage = message.toLowerCase();
        return lowerMessage.contains("sudah tersedia")
                || lowerMessage.contains("sudah ada");
    }
}
