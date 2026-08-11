package com.example.payroll_service.payload.res;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Data;

@Data
public class BuktiPotong1721A1Res {
    private Integer tahunPajak;
    private String namaPerusahaan;
    private String npwpPerusahaan;
    private Integer karyawanId;
    private String namaKaryawan;
    private String nip;
    private String npwpKaryawan;
    private String statusPtkp;
    private String jabatan;
    private BigDecimal penghasilanBrutoSetahun;
    private BigDecimal biayaJabatan;
    private BigDecimal iuranPensiunBpjsPengurang;
    private BigDecimal totalPengurang;
    private BigDecimal penghasilanNetoSetahun;
    private BigDecimal ptkp;
    private BigDecimal pkp;
    private BigDecimal pph21TerutangSetahun;
    private BigDecimal pph21TelahDipotong;
    private String statusPajak;
    private LocalDate tanggalCetak;
}
