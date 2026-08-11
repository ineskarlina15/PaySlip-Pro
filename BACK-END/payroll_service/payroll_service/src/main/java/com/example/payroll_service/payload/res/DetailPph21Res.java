package com.example.payroll_service.payload.res;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DetailPph21Res {
    private Integer detailPph21IdRes;
    private Integer slipGajiIdRes;
    private Integer karyawanIdRes;
    private String nipRes;
    private String namaKaryawanRes;
    private String jabatanRes;
    private String statusPtkpRes;
    private Integer periodeIdRes;
    private String periodeGajiRes;
    private Integer bulanRes;
    private Integer tahunRes;
    private String jenisPerhitunganRes;
    private String kategoriTerRes;
    private BigDecimal tarifRes;
    private BigDecimal tarifTerRes;
    private String metodePajakRes;
    private BigDecimal gajiPokokRes;
    private BigDecimal tunjanganRes;
    private BigDecimal bonusThrRes;
    private BigDecimal brutoAwalRes;
    private BigDecimal tunjanganPajakRes;
    private BigDecimal brutoSetelahGrossUpRes;
    private BigDecimal bpjsKesehatanRes;
    private BigDecimal bpjsKetenagakerjaanRes;
    private BigDecimal iuranPensiunRes;
    private BigDecimal totalPengurangRes;
    private BigDecimal penghasilanBrutoRes;
    private BigDecimal penghasilanNetoRes;
    private BigDecimal ptkpRes;
    private BigDecimal pkpRes;
    private BigDecimal pph21Res;
    private BigDecimal pph21DipotongRes;
    private BigDecimal pph21DitanggungPerusahaanRes;
    private BigDecimal takeHomePayRes;
    private String rumusPerhitunganRes;
    private BigDecimal brutoBulananTerRes;
    private BigDecimal brutoSetahunRes;
    private BigDecimal totalPengurangSetahunRes;
    private BigDecimal penghasilanNetoSetahunRes;
    private BigDecimal pph21TerutangSetahunRes;
    private BigDecimal totalPph21JanuariNovemberRes;
    private BigDecimal pph21DesemberRes;
}
