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

import com.example.payroll_service.payload.req.KomponenGajiReq;
import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.payload.res.KomponenGajiRes;
import com.example.payroll_service.service.KomponenGajiService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/komponen-gaji")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
@Validated
public class KomponenGajiController {
    @Autowired
    KomponenGajiService komponenGajiService;

    @GetMapping("/getKomponenGaji")
    public ResponseEntity<?> getKomponenGajiLegacy(){
        return getKomponenGaji();
    }

    @GetMapping
    public ResponseEntity<?> getKomponenGaji(){
        try {
            List<KomponenGajiRes> result = komponenGajiService.getDataKomponenGaji();
            return new ResponseEntity<>(ApiRes.success("Data komponen gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/getKomponenGajiById")
    public ResponseEntity<?> getKomponenGajiByIdLegacy(@RequestParam("id") @Positive(message = "Id komponen gaji tidak valid") Integer komponenGajiId){
        return getKomponenGajiByIdInternal(komponenGajiId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getKomponenGajiById(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id komponen gaji tidak valid") Integer komponenGajiId){
        return getKomponenGajiByIdInternal(komponenGajiId);
    }

    private ResponseEntity<?> getKomponenGajiByIdInternal(Integer komponenGajiId) {
        try {
            KomponenGajiRes result = komponenGajiService.getDataKomponenGajiById(komponenGajiId);
            return new ResponseEntity<>(ApiRes.success("Data komponen gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/insertKomponenGaji")
    public ResponseEntity<?> insertKomponenGajiLegacy(@Valid @RequestBody KomponenGajiReq payload){
        return insertKomponenGaji(payload);
    }

    @PostMapping
    public ResponseEntity<?> insertKomponenGaji(@Valid @RequestBody KomponenGajiReq payload){
        try {
            komponenGajiService.insertDataKomponenGaji(payload);
            return new ResponseEntity<>(ApiRes.success("Data komponen gaji berhasil disimpan", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping("/updateKomponenGaji")
    public ResponseEntity<?> updateKomponenGajiLegacy(@RequestParam("id") @Positive(message = "Id komponen gaji tidak valid") Integer komponenGajiId, @Valid @RequestBody KomponenGajiReq payload){
        return updateKomponenGajiInternal(komponenGajiId, payload);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateKomponenGaji(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id komponen gaji tidak valid") Integer komponenGajiId, @Valid @RequestBody KomponenGajiReq payload){
        return updateKomponenGajiInternal(komponenGajiId, payload);
    }

    private ResponseEntity<?> updateKomponenGajiInternal(Integer komponenGajiId, KomponenGajiReq payload) {
        try {
            komponenGajiService.updateDataKomponenGaji(komponenGajiId, payload);
            return new ResponseEntity<>(ApiRes.success("Data komponen gaji berhasil diupdate", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    } 

    @DeleteMapping("/deleteKomponenGaji")
    public ResponseEntity<?> deleteKomponenGajiLegacy(@RequestParam("id") @Positive(message = "Id komponen gaji tidak valid") Integer komponenGajiId){
        return deleteKomponenGajiInternal(komponenGajiId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteKomponenGaji(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id komponen gaji tidak valid") Integer komponenGajiId){
        return deleteKomponenGajiInternal(komponenGajiId);
    }

    private ResponseEntity<?> deleteKomponenGajiInternal(Integer komponenGajiId) {
        try {
            komponenGajiService.deleteDataKomponenGaji(komponenGajiId);
            return new ResponseEntity<>(ApiRes.success("Data komponen gaji berhasil dihapus", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    } 
}
