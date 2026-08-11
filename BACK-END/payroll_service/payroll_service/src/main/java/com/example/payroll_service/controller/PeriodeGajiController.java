 package com.example.payroll_service.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.payroll_service.payload.req.PeriodeGajiReq;
import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.payload.res.PeriodeGajiRes;
import com.example.payroll_service.service.PeriodeGajiService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/periode-gaji")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
@Validated
public class PeriodeGajiController {
    @Autowired
    PeriodeGajiService periodeGajiService;

    @GetMapping("/getPeriodeGaji")
    public ResponseEntity<?> getPeriodeGajiLegacy() {
        return getPeriodeGaji();
    }

    @GetMapping
    public ResponseEntity<?> getPeriodeGaji() {
        try {
            List<PeriodeGajiRes> result = periodeGajiService.getDataPeriodeGaji();
            return new ResponseEntity<>(ApiRes.success("Data periode gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/getPeriodeGajiById")
    public ResponseEntity<?> getPeriodeGajiByIdLegacy(@RequestParam("id") @Positive(message = "Id periode tidak valid") Integer periodeId) {
        return getPeriodeGajiByIdInternal(periodeId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPeriodeGajiById(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id periode tidak valid") Integer periodeId) {
        return getPeriodeGajiByIdInternal(periodeId);
    }

    private ResponseEntity<?> getPeriodeGajiByIdInternal(Integer periodeId) {
        try {
            PeriodeGajiRes result = periodeGajiService.getDataPeriodeGajiById(periodeId);
            return new ResponseEntity<>(ApiRes.success("Data periode gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/insertPeriodeGaji")
    public ResponseEntity<?> insertPeriodeGajiLegacy(@Valid @RequestBody PeriodeGajiReq payload) {
        return insertPeriodeGaji(payload);
    }

    @PostMapping
    public ResponseEntity<?> insertPeriodeGaji(@Valid @RequestBody PeriodeGajiReq payload) {
        try {
            periodeGajiService.insertDataPeriodeGaji(payload);
            return new ResponseEntity<>(ApiRes.success("Data periode gaji berhasil disimpan", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping("/updatePeriodeGaji")
    public ResponseEntity<?> updatePeriodeGajiLegacy(@RequestParam("id") @Positive(message = "Id periode tidak valid") Integer periodeId, @Valid @RequestBody PeriodeGajiReq payload) {
        return updatePeriodeGajiInternal(periodeId, payload);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePeriodeGaji(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id periode tidak valid") Integer periodeId, @Valid @RequestBody PeriodeGajiReq payload) {
        return updatePeriodeGajiInternal(periodeId, payload);
    }

    private ResponseEntity<?> updatePeriodeGajiInternal(Integer periodeId, PeriodeGajiReq payload) {
        try {
            periodeGajiService.updateDataPeriodeGaji(periodeId,payload);
            return new ResponseEntity<>(ApiRes.success("Data periode gaji berhasil diupdate", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/deletePeriodeGaji")
    public ResponseEntity<?> deletePeriodeGajiLegacy(@RequestParam("id") @Positive(message = "Id periode tidak valid") Integer periodeId) {
        return deletePeriodeGajiInternal(periodeId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePeriodeGaji(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id periode tidak valid") Integer periodeId) {
        return deletePeriodeGajiInternal(periodeId);
    }

    private ResponseEntity<?> deletePeriodeGajiInternal(Integer periodeId) {
        try {
            periodeGajiService.deleteDataPeriodeGaji(periodeId);
            return new ResponseEntity<>(ApiRes.success("Data periode gaji berhasil dihapus", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
