package com.example.payroll_service.payload.res;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KomponenGajiRes {
    private Integer komponenGajiIdRes;
    private Integer karyawanIdRes;
    private String namaKaryawanRes;
    private String nipRes;
    private BigDecimal gajiPokokRes;
    private BigDecimal tunjanganRes;
    private BigDecimal bonusRes;
    private BigDecimal jkkPerusahaanRes;
    private BigDecimal jkmPerusahaanRes;
    private BigDecimal jpkPerusahaanRes;
    private BigDecimal jhtKaryawanRes;
    private BigDecimal jpKaryawanRes;
    private BigDecimal iuranPensiunRes;
    private String metodePph21Res;
}
