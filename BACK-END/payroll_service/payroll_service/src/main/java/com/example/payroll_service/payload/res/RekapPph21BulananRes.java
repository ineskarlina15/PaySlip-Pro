package com.example.payroll_service.payload.res;

import java.math.BigDecimal;
import java.util.List;

import lombok.Data;

@Data
public class RekapPph21BulananRes {
    private Integer periodeId;
    private Integer bulan;
    private Integer tahun;
    private Integer totalKaryawan;
    private BigDecimal totalBruto;
    private BigDecimal totalPph21;
    private BigDecimal totalPph21DitanggungKaryawan;
    private BigDecimal totalPph21DitanggungPerusahaan;
    private BigDecimal totalTunjanganPajakGrossUp;
    private List<Detail> detail;

    @Data
    public static class Detail {
        private Integer no;
        private String nip;
        private String namaKaryawan;
        private String statusPtkp;
        private String kategoriTer;
        private String metodePajak;
        private BigDecimal penghasilanBruto;
        private BigDecimal tarifTer;
        private BigDecimal pph21;
        private BigDecimal tunjanganPajak;
        private BigDecimal pph21Dipotong;
        private BigDecimal pph21DitanggungPerusahaan;
    }
}
