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
public class SlipGajiReq {
    @NotNull(message = "Periode wajib diisi")
    @Positive(message = "Periode tidak valid")
    private Integer periodeIdReq;

    @NotNull(message = "Karyawan wajib diisi")
    @Positive(message = "Karyawan tidak valid")
    private Integer karyawanIdReq;

    @NotNull(message = "Gaji pokok wajib diisi")
    @DecimalMin(value = "0.0", inclusive = false, message = "Gaji pokok harus lebih dari 0")
    private BigDecimal gajiPokokReq;

    @DecimalMin(value = "0.0", message = "Tunjangan jabatan tidak boleh negatif")
    private BigDecimal tunjanganJabatanReq;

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

    @DecimalMin(value = "0.0", message = "Gaji bruto tidak boleh negatif")
    private BigDecimal gajiBrutoReq;

    @DecimalMin(value = "0.0", message = "Pengurang pajak tidak boleh negatif")
    private BigDecimal pengurangPajakReq;

    @DecimalMin(value = "0.0", message = "Penghasilan neto tidak boleh negatif")
    private BigDecimal penghasilanNetoReq;

    @NotBlank(message = "Metode PPh21 wajib diisi")
    private String metodePph21Req;

    @NotBlank(message = "Skema PPh21 wajib diisi")
    private String skemaPph21Req;

    private String kategoriTerReq;

    @DecimalMin(value = "0.0", message = "Tarif PPh21 tidak boleh negatif")
    private BigDecimal tarifPph21Req;

    @DecimalMin(value = "0.0", message = "PPh21 tidak boleh negatif")
    private BigDecimal pph21Req;

    private String pph21DitanggungSiapaReq;

    @DecimalMin(value = "0.0", message = "Gross up tambahan tidak boleh negatif")
    private BigDecimal grossUpTambahanReq;

    @DecimalMin(value = "0.0", message = "Take home pay tidak boleh negatif")
    private BigDecimal takeHomePayReq;

    @DecimalMin(value = "0.0", message = "Total beban perusahaan tidak boleh negatif")
    private BigDecimal totalBebanPerusahaanReq;

    private String pdfPathReq;
    private Boolean statusKirimEmailReq;
}
