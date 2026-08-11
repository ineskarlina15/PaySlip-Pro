package com.example.payroll_service.payload.res;

import java.math.BigDecimal;
import java.util.List;

import lombok.Data;

@Data
public class LaporanPenggajianRes {
    private Integer periodeId;
    private Integer bulan;
    private Integer tahun;
    private Integer totalKaryawan;
    private BigDecimal totalGajiPokok;
    private BigDecimal totalTunjangan;
    private BigDecimal totalBonus;
    private BigDecimal totalPenghasilanBruto;
    private BigDecimal totalBpjsKesehatan;
    private BigDecimal totalBpjsKetenagakerjaan;
    private BigDecimal totalPph21;
    private BigDecimal totalTakeHomePay;
    private BigDecimal totalBebanPerusahaan;
    private List<Detail> detail;

    @Data
    public static class Detail {
        private Integer no;
        private String nip;
        private String namaKaryawan;
        private String jabatan;
        private String statusPtkp;
        private String metodePajak;
        private BigDecimal gajiPokok;
        private BigDecimal totalTunjangan;
        private BigDecimal bonus;
        private BigDecimal bruto;
        private BigDecimal totalPotongan;
        private BigDecimal pph21;
        private BigDecimal takeHomePay;
    }
}
