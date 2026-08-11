package com.example.payroll_service.service;

import java.util.List;

import com.example.payroll_service.payload.res.BuktiPotong1721A1Res;
import com.example.payroll_service.payload.res.LaporanPenggajianRes;
import com.example.payroll_service.payload.res.RekapPph21BulananRes;

public interface LaporanService {
    public LaporanPenggajianRes getLaporanPenggajian(Integer periodeId) throws Exception;
    public LaporanPenggajianRes getLaporanPenggajian(Integer periodeId, String keyword) throws Exception;
    public byte[] exportLaporanPenggajianExcel(Integer periodeId) throws Exception;
    public byte[] exportLaporanPenggajianPdf(Integer periodeId) throws Exception;
    public RekapPph21BulananRes getRekapPph21Bulanan(Integer periodeId) throws Exception;
    public RekapPph21BulananRes getRekapPph21Bulanan(Integer periodeId, String keyword) throws Exception;
    public byte[] exportRekapPph21BulananExcel(Integer periodeId) throws Exception;
    public byte[] exportRekapPph21BulananPdf(Integer periodeId) throws Exception;
    public BuktiPotong1721A1Res getBuktiPotong1721A1(Integer karyawanId, Integer tahun) throws Exception;
    public List<BuktiPotong1721A1Res> searchBuktiPotong1721A1(String keyword, Integer tahun) throws Exception;
    public byte[] exportBuktiPotong1721A1Pdf(Integer karyawanId, Integer tahun) throws Exception;
}
