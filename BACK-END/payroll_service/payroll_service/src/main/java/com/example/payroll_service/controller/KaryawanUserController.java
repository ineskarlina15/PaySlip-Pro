package com.example.payroll_service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.payload.res.KaryawanRes;
import com.example.payroll_service.service.KaryawanService;

import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/karyawan/user")
@Validated
public class KaryawanUserController {
    @Autowired
    KaryawanService karyawanService;

    @GetMapping("/{userId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> getKaryawanByUserId(
            @PathVariable("userId") @Positive(message = "Id user tidak valid") Integer userId
    ) {
        try {
            KaryawanRes result = karyawanService.getDataKaryawanByUserId(userId);
            return new ResponseEntity<>(ApiRes.success("Data karyawan berhasil diambil", result), HttpStatus.OK);
        } catch (AccessDeniedException e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
