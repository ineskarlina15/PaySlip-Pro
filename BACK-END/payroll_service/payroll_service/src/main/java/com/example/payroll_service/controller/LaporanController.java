package com.example.payroll_service.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.payroll_service.payload.res.ApiRes;
import com.example.payroll_service.service.LaporanService;

import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/laporan")
@Validated
public class LaporanController {
    private final LaporanService laporanService;

    public LaporanController(LaporanService laporanService) {
        this.laporanService = laporanService;
    }

    @GetMapping("/penggajian/periode/{periodeId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> getLaporanPenggajian(
            @PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId,
            @RequestParam(value = "keyword", required = false) String keyword
    ) {
        try {
            return ResponseEntity.ok(ApiRes.success(
                    "Laporan penggajian berhasil diambil",
                    laporanService.getLaporanPenggajian(periodeId, keyword)
            ));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/penggajian/periode/{periodeId}/export-excel")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> exportLaporanPenggajianExcel(
            @PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId
    ) {
        try {
            return excel("laporan-penggajian.xlsx", laporanService.exportLaporanPenggajianExcel(periodeId));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/penggajian/periode/{periodeId}/export-pdf")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> exportLaporanPenggajianPdf(
            @PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId
    ) {
        try {
            return pdf("laporan-penggajian.pdf", laporanService.exportLaporanPenggajianPdf(periodeId));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/pph21/periode/{periodeId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> getRekapPph21Bulanan(
            @PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId,
            @RequestParam(value = "keyword", required = false) String keyword
    ) {
        try {
            return ResponseEntity.ok(ApiRes.success(
                    "Rekap PPh21 bulanan berhasil diambil",
                    laporanService.getRekapPph21Bulanan(periodeId, keyword)
            ));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/pph21/periode/{periodeId}/export-excel")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> exportRekapPph21BulananExcel(
            @PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId
    ) {
        try {
            return excel("rekap-pph21-bulanan.xlsx", laporanService.exportRekapPph21BulananExcel(periodeId));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/pph21/periode/{periodeId}/export-pdf")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> exportRekapPph21BulananPdf(
            @PathVariable("periodeId") @Positive(message = "Id periode tidak valid") Integer periodeId
    ) {
        try {
            return pdf("rekap-pph21-bulanan.pdf", laporanService.exportRekapPph21BulananPdf(periodeId));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/bukti-potong/{karyawanId}/tahun/{tahun}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> getBuktiPotong1721A1(
            @PathVariable("karyawanId") @Positive(message = "Id karyawan tidak valid") Integer karyawanId,
            @PathVariable("tahun") @Positive(message = "Tahun pajak tidak valid") Integer tahun
    ) {
        try {
            return ResponseEntity.ok(ApiRes.success(
                    "Bukti potong 1721-A1 berhasil diambil",
                    laporanService.getBuktiPotong1721A1(karyawanId, tahun)
            ));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/bukti-potong/search")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE')")
    public ResponseEntity<?> searchBuktiPotong1721A1(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam("tahun") @Positive(message = "Tahun pajak tidak valid") Integer tahun
    ) {
        try {
            return ResponseEntity.ok(ApiRes.success(
                    "Data bukti potong 1721-A1 berhasil diambil",
                    laporanService.searchBuktiPotong1721A1(keyword, tahun)
            ));
        } catch (Exception e) {
            return error(e);
        }
    }

    @GetMapping("/bukti-potong/{karyawanId}/tahun/{tahun}/download-pdf")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','FINANCE','KARYAWAN')")
    public ResponseEntity<?> exportBuktiPotong1721A1Pdf(
            @PathVariable("karyawanId") @Positive(message = "Id karyawan tidak valid") Integer karyawanId,
            @PathVariable("tahun") @Positive(message = "Tahun pajak tidak valid") Integer tahun
    ) {
        try {
            return pdf("bukti-potong-1721-a1.pdf", laporanService.exportBuktiPotong1721A1Pdf(karyawanId, tahun));
        } catch (Exception e) {
            return error(e);
        }
    }

    private ResponseEntity<?> excel(String filename, byte[] data) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename);
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    private ResponseEntity<?> pdf(String filename, byte[] data) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename);
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    private ResponseEntity<?> error(Exception e) {
        if (e instanceof AccessDeniedException) {
            return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.FORBIDDEN);
        }
        return new ResponseEntity<>(ApiRes.error(e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
