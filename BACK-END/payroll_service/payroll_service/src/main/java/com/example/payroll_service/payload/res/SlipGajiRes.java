package com.example.payroll_service.payload.res;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SlipGajiRes {
    private Integer slipGajiIdRes;

    private Integer periodeIdRes;
    private Integer bulanRes;
    private Integer tahunRes;

    private Integer karyawanIdRes;
    private String namaKaryawanRes;
    private String nipRes;

    private BigDecimal gajiPokokRes;
    private BigDecimal tunjanganJabatanRes;
    private BigDecimal bonusRes;

    private BigDecimal jkkPerusahaanRes;
    private BigDecimal jkmPerusahaanRes;
    private BigDecimal jpkPerusahaanRes;
    private BigDecimal jhtKaryawanRes;
    private BigDecimal jpKaryawanRes;
    private BigDecimal iuranPensiunRes;

    private BigDecimal gajiBrutoRes;
    private BigDecimal pengurangPajakRes;
    private BigDecimal penghasilanNetoRes;

    private String metodePph21Res;
    private String skemaPph21Res;
    private String kategoriTerRes;

    private BigDecimal tarifPph21Res;
    private BigDecimal pph21Res;
    private String pph21DitanggungSiapaRes;
    private BigDecimal grossUpTambahanRes;

    private BigDecimal takeHomePayRes;
    private BigDecimal totalBebanPerusahaanRes;

    private String pdfPathRes;
    private Boolean statusKirimEmailRes;
    private LocalDateTime createdAtRes;
}
