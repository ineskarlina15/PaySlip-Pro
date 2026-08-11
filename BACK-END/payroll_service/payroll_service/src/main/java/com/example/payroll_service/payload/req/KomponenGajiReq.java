package com.example.payroll_service.payload.req;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KomponenGajiReq {
    @NotNull(message = "Karyawan wajib diisi")
    @Positive(message = "Karyawan tidak valid")
    private Integer karyawanIdReq;

    @NotNull(message = "Gaji pokok wajib diisi")
    @DecimalMin(value = "0.0", inclusive = false, message = "Gaji pokok harus lebih dari 0")
    private BigDecimal gajiPokokReq;

    @DecimalMin(value = "0.0", message = "Tunjangan tidak boleh negatif")
    private BigDecimal tunjanganReq;

    @DecimalMin(value = "0.0", message = "Bonus tidak boleh negatif")
    private BigDecimal bonusReq;

    @DecimalMin(value = "0.0", message = "JKK perusahaan tidak boleh negatif")
    private BigDecimal jkkPerusahaanReq;

    @DecimalMin(value = "0.0", message = "JKM perusahaan tidak boleh negatif")
    private BigDecimal jkmPerusahaanReq;

    @DecimalMin(value = "0.0", message = "JPK perusahaan tidak boleh negatif")
    private BigDecimal jpkPerusahaanReq;

    @DecimalMin(value = "0.0", message = "JHT karyawan tidak boleh negatif")
    private BigDecimal jhtKaryawanReq;

    @DecimalMin(value = "0.0", message = "JP karyawan tidak boleh negatif")
    private BigDecimal jpKaryawanReq;

    @DecimalMin(value = "0.0", message = "Iuran pensiun tidak boleh negatif")
    private BigDecimal iuranPensiunReq;

    @NotBlank(message = "Metode PPh21 wajib diisi")
    private String metodePph21Req;

    private Boolean isActiveReq;
}
