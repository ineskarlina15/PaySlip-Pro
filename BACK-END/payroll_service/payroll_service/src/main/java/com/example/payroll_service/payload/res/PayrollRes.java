package com.example.payroll_service.payload.res;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PayrollRes {
    private Integer slipGajiIdRes;
    private Integer karyawanIdRes;
    private String namaKaryawanRes;
    private String nipRes;
    private Integer periodeIdRes;
    private Integer bulanRes;
    private Integer tahunRes;
    private BigDecimal gajiPokokRes;
    private BigDecimal tunjanganRes;
    private BigDecimal bonusRes;
    private BigDecimal gajiBrutoRes;
    private BigDecimal pengurangPajakRes;
    private BigDecimal penghasilanNetoRes;
    private String kategoriTerRes;
    private String jenisPerhitunganRes;
    private BigDecimal tarifPph21Res;
    private BigDecimal ptkpRes;
    private BigDecimal pkpRes;
    private BigDecimal pph21Res;
    private BigDecimal takeHomePayRes;
    private BigDecimal totalBebanPerusahaanRes;
}
