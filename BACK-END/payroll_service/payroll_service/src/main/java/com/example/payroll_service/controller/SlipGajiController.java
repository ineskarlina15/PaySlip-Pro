package com.example.payroll_service.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.payroll_service.payload.req.SlipGajiReq;
import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.payload.res.SlipGajiRes;
import com.example.payroll_service.service.EmailService;
import com.example.payroll_service.service.SlipGajiService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/slip-gaji")
@Validated
public class SlipGajiController {
    @Autowired
    SlipGajiService slipGajiService;

    @Autowired
    EmailService emailService;

    @GetMapping("/getSlipGaji")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> getSlipGaji() {
        try {
            List<SlipGajiRes> result = slipGajiService.getDataSlipGaji();
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/getSlipGajiById")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> getSlipGajiById(@RequestParam("id") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId) {
        try {
            SlipGajiRes result = slipGajiService.getDataSlipGajiById(slipGajiId);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> searchSlipGaji(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "karyawanId", required = false) Integer karyawanId,
            @RequestParam(value = "bulan", required = false) Integer bulan,
            @RequestParam(value = "tahun", required = false) Integer tahun,
            @RequestParam(value = "statusKirimEmail", required = false) Boolean statusKirimEmail
    ) {
        try {
            List<SlipGajiRes> result = slipGajiService.searchDataSlipGaji(
                    keyword,
                    karyawanId,
                    bulan,
                    tahun,
                    statusKirimEmail
            );
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{slipGajiId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> getSlipGajiByPathId(
            @PathVariable("slipGajiId") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId
    ) {
        try {
            SlipGajiRes result = slipGajiService.getDataSlipGajiById(slipGajiId);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil diambil", result), HttpStatus.OK);
        } catch (AccessDeniedException e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{slipGajiId}/download-pdf")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> downloadSlipGajiPdf(
            @PathVariable("slipGajiId") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId
    ) {
        try {
            byte[] result = slipGajiService.exportSlipGajiPdf(slipGajiId);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=slip-gaji.pdf");

            return new ResponseEntity<>(result, headers, HttpStatus.OK);
        } catch (AccessDeniedException e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/karyawan/{karyawanId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> getSlipGajiByKaryawanId(@PathVariable("karyawanId") @Positive(message = "Id karyawan tidak valid") Integer karyawanId) {
        try {
            List<SlipGajiRes> result = slipGajiService.getDataSlipGajiByKaryawanId(karyawanId);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji karyawan berhasil diambil", result), HttpStatus.OK);
        } catch (AccessDeniedException e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/periode/{periodeId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> getSlipGajiByPeriodeId(@PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId) {
        try {
            List<SlipGajiRes> result = slipGajiService.getDataSlipGajiByPeriodeId(periodeId);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji periode berhasil diambil", result), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/insertSlipGaji")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> insertSlipGajiLegacy(@Valid @RequestBody SlipGajiReq payload) {
        return insertSlipGaji(payload);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> insertSlipGaji(@Valid @RequestBody SlipGajiReq payload) {
        try {
            slipGajiService.insertDataSlipGaji(payload);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil disimpan", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping("/updateSlipGaji")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> updateSlipGajiLegacy(@RequestParam("id") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId, @Valid @RequestBody SlipGajiReq payload) {
        return updateSlipGaji(slipGajiId, payload);
    }

    @PutMapping("/{slipGajiId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> updateSlipGaji(@org.springframework.web.bind.annotation.PathVariable("slipGajiId") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId, @Valid @RequestBody SlipGajiReq payload) {
        try {
            slipGajiService.updateDataSlipGaji(slipGajiId, payload);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil diupdate", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/deleteSlipGaji")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> deleteSlipGajiLegacy(@RequestParam("id") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId) {
        return deleteSlipGaji(slipGajiId);
    }

    @DeleteMapping("/{slipGajiId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> deleteSlipGaji(@org.springframework.web.bind.annotation.PathVariable("slipGajiId") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId) {
        try {
            slipGajiService.deleteDataSlipGaji(slipGajiId);
            return new ResponseEntity<>(ApiRes.success("Data slip gaji berhasil dihapus", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/email/{slipGajiId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> kirimEmailSlipGaji(@PathVariable("slipGajiId") @Positive(message = "Id slip gaji tidak valid") Integer slipGajiId) {
        try {
            emailService.kirimEmailSlipGaji(slipGajiId);
            return new ResponseEntity<>(ApiRes.success("Email slip gaji berhasil dikirim", null), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
