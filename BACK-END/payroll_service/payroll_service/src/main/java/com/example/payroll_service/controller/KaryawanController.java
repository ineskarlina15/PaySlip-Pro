
package com.example.payroll_service.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
import org.springframework.web.multipart.MultipartFile;

import com.example.payroll_service.payload.req.KaryawanReq;
import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.payload.res.KaryawanRes;
import com.example.payroll_service.service.KaryawanService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/karyawan")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
@Validated
public class KaryawanController {
    @Autowired
    KaryawanService karyawanService;

    @GetMapping("/getKaryawan")
    public ResponseEntity<?> getKaryawanLegacy(@RequestParam(value = "keyword", required = false) String keyword){
        return getKaryawan(keyword);
    }

    @GetMapping
    public ResponseEntity<?> getKaryawan(@RequestParam(value = "keyword", required = false) String keyword){
        try {
            List<KaryawanRes> result = karyawanService.searchDataKaryawan(keyword);
            return new ResponseEntity<>(ApiRes.success("Data karyawan berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/getKaryawanById")
    public ResponseEntity<?> getKaryawanByIdLegacy(@RequestParam("id") @Positive(message = "Id karyawan tidak valid") Integer karyawanId) {
        return getKaryawanByIdInternal(karyawanId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getKaryawanById(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id karyawan tidak valid") Integer karyawanId) {
        return getKaryawanByIdInternal(karyawanId);
    }

    private ResponseEntity<?> getKaryawanByIdInternal(Integer karyawanId) {
        try {
            KaryawanRes result = karyawanService.getDataKaryawanById(karyawanId);
            return new ResponseEntity<>(ApiRes.success("Data karyawan berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/insertKaryawan")
    public ResponseEntity<?> insertKaryawanLegacy(@Valid @RequestBody KaryawanReq payload) {
        return insertKaryawan(payload);
    }

    @PostMapping
    public ResponseEntity<?> insertKaryawan(@Valid @RequestBody KaryawanReq payload) {
        try {
            karyawanService.insertDataKaryawan(payload);
            return new ResponseEntity<>(ApiRes.success("Data karyawan berhasil disimpan", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping("/updateKaryawan")
    public ResponseEntity<?> updateKaryawanLegacy(@RequestParam("id") @Positive(message = "Id karyawan tidak valid") Integer karyawanId, @Valid @RequestBody KaryawanReq payload) {
        return updateKaryawanInternal(karyawanId, payload);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateKaryawan(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id karyawan tidak valid") Integer karyawanId, @Valid @RequestBody KaryawanReq payload) {
        return updateKaryawanInternal(karyawanId, payload);
    }

    private ResponseEntity<?> updateKaryawanInternal(Integer karyawanId, KaryawanReq payload) {
        try {
            karyawanService.updateDataKaryawan(karyawanId, payload);
            return new ResponseEntity<>(ApiRes.success("Data karyawan berhasil diupdate", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/deleteKaryawan")
    public ResponseEntity<?> deleteKaryawanLegacy(@RequestParam("id") @Positive(message = "Id karyawan tidak valid") Integer karyawanId) {
        return deleteKaryawanInternal(karyawanId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteKaryawan(@org.springframework.web.bind.annotation.PathVariable("id") @Positive(message = "Id karyawan tidak valid") Integer karyawanId) {
        return deleteKaryawanInternal(karyawanId);
    }

    private ResponseEntity<?> deleteKaryawanInternal(Integer karyawanId) {
        try {
            karyawanService.deleteDataKaryawan(karyawanId);
            return new ResponseEntity<>(ApiRes.success("Data karyawan berhasil dinonaktifkan", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/download-template")
    public ResponseEntity<?> downloadTemplateKaryawanExcel() {
        try {
            byte[] result = karyawanService.downloadTemplateKaryawanExcel();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
            headers.set(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=template-upload-karyawan.xlsx");

            return new ResponseEntity<>(result, headers, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/upload-excel")
    public ResponseEntity<?> uploadKaryawanExcel(@RequestParam("file") MultipartFile file) {
        try {
            Integer totalData = karyawanService.uploadKaryawanExcel(file);
            return new ResponseEntity<>(
                    ApiRes.success("Upload Excel berhasil. Total data tersimpan: " + totalData, totalData),
                    HttpStatus.OK
            );
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/export-excel")
    public ResponseEntity<?> exportKaryawanExcel() {
        try {
            byte[] result = karyawanService.exportKaryawanExcel();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
            headers.set(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=data-karyawan.xlsx");

            return new ResponseEntity<>(result, headers, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

}
