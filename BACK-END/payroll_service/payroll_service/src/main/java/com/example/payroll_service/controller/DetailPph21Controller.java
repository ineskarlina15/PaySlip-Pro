package com.example.payroll_service.controller;

import java.util.List;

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
import com.example.payroll_service.payload.res.DetailPph21Res;
import com.example.payroll_service.service.DetailPph21Service;

import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/detail-pph21")
@Validated
public class DetailPph21Controller {
    @Autowired
    DetailPph21Service detailPph21Service;

    @GetMapping("/slip/{slipGajiId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> getDetailPph21BySlipGajiId(@PathVariable("slipGajiId") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId) {
        try {
            List<DetailPph21Res> result = detailPph21Service.getDataDetailPph21BySlipGajiId(slipGajiId);
            return new ResponseEntity<>(ApiRes.success("Detail PPh21 berhasil diambil", result), HttpStatus.OK);
        } catch (AccessDeniedException e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
