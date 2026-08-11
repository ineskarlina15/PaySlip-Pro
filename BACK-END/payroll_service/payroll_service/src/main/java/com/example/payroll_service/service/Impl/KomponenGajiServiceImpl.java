package com.example.payroll_service.service.Impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.Karyawan;
import com.example.payroll_service.entity.KomponenGaji;
import com.example.payroll_service.payload.req.KomponenGajiReq;
import com.example.payroll_service.payload.res.KomponenGajiRes;
import com.example.payroll_service.repository.KaryawanRepository;
import com.example.payroll_service.repository.KomponenGajiRepository;
import com.example.payroll_service.service.KomponenGajiService;

@Service
public class KomponenGajiServiceImpl implements KomponenGajiService{
    @Autowired
    KomponenGajiRepository komponenGajiRepository;

    @Autowired
    KaryawanRepository karyawanRepository;

    @Override
    public List<KomponenGajiRes> getDataKomponenGaji() throws Exception{
        List<KomponenGaji> listKomponenGaji = komponenGajiRepository.findAll();
        List<KomponenGajiRes> result = new ArrayList<>();

        for (KomponenGaji komponenGaji : listKomponenGaji) {
            result.add(toResponse(komponenGaji));
        }
        return result;
    }

    @Override
    public KomponenGajiRes getDataKomponenGajiById(Integer komponenGajiId) throws Exception {
        KomponenGaji komponenGaji = komponenGajiRepository.findById(komponenGajiId).orElse(null);

        if (komponenGaji == null) {
            throw new Exception("Data komponen gaji tidak ditemukan");
        }

        return toResponse(komponenGaji);
    }

    @Override
    public void insertDataKomponenGaji(KomponenGajiReq payload) throws Exception{
        validateNominal(payload);

        Karyawan karyawan = karyawanRepository.findById(payload.getKaryawanIdReq()).orElse(null);

        if (karyawan == null) {
            throw new Exception("Data karyawan tidak ditemukan");
        }

        if (komponenGajiRepository.existsByKaryawanId(payload.getKaryawanIdReq())) {
            throw new Exception("Komponen gaji untuk karyawan ini sudah ada");
        }

        KomponenGaji komponenGaji = new KomponenGaji();
        komponenGaji.setKaryawan(karyawan);
        komponenGaji.setGajiPokok(payload.getGajiPokokReq());
        komponenGaji.setTunjangan(payload.getTunjanganReq());
        komponenGaji.setBonus(payload.getBonusReq());
        komponenGaji.setJkkPerusahaan(payload.getJkkPerusahaanReq());
        komponenGaji.setJkmPerusahaan(payload.getJkmPerusahaanReq());
        komponenGaji.setJpkPerusahaan(payload.getJpkPerusahaanReq());
        komponenGaji.setJhtKaryawan(payload.getJhtKaryawanReq());
        komponenGaji.setJpKaryawan(payload.getJpKaryawanReq());
        komponenGaji.setIuranPensiun(payload.getIuranPensiunReq());
        komponenGaji.setMetodePph21(payload.getMetodePph21Req());

        komponenGajiRepository.save(komponenGaji);
    } 

    @Override
    public void updateDataKomponenGaji(Integer komponenGajiId,KomponenGajiReq payload) throws Exception{
        validateNominal(payload);

        KomponenGaji komponenGaji = komponenGajiRepository.findById(komponenGajiId).orElse(null);

        if (komponenGaji == null) {
            throw new Exception("Data komponen gaji tidak ditemukan");
        }

        Karyawan karyawan = karyawanRepository.findById(payload.getKaryawanIdReq()).orElse(null);

        if (karyawan == null) {
            throw new Exception("Data karyawan tidak ditemukan");
        }

        komponenGaji.setKaryawan(karyawan);
        komponenGaji.setGajiPokok(payload.getGajiPokokReq());
        komponenGaji.setTunjangan(payload.getTunjanganReq());
        komponenGaji.setBonus(payload.getBonusReq());
        komponenGaji.setJkkPerusahaan(payload.getJkkPerusahaanReq());
        komponenGaji.setJkmPerusahaan(payload.getJkmPerusahaanReq());
        komponenGaji.setJpkPerusahaan(payload.getJpkPerusahaanReq());
        komponenGaji.setJhtKaryawan(payload.getJhtKaryawanReq());
        komponenGaji.setJpKaryawan(payload.getJpKaryawanReq());
        komponenGaji.setIuranPensiun(payload.getIuranPensiunReq());
        komponenGaji.setMetodePph21(payload.getMetodePph21Req());

        komponenGajiRepository.save(komponenGaji);
    }

    @Override
    public void deleteDataKomponenGaji(Integer komponenGajiId) throws Exception {
        KomponenGaji komponenGaji = komponenGajiRepository.findById(komponenGajiId).orElse(null);

        if (komponenGaji == null) {
            throw new Exception("Data komponen gaji tidak ditemukan");
        }

        komponenGajiRepository.delete(komponenGaji);
    }

    //gaji pokok harus > 0, komponen lain tidak boleh negatif
    private void validateNominal(KomponenGajiReq payload) throws Exception {
        if (payload.getGajiPokokReq() == null
                || payload.getGajiPokokReq().compareTo(BigDecimal.ZERO) <= 0) {
            throw new Exception("Gaji pokok harus lebih dari 0");
        }

        validateNotNegative(payload.getTunjanganReq(), "Tunjangan");
        validateNotNegative(payload.getBonusReq(), "Bonus");
        validateNotNegative(payload.getJkkPerusahaanReq(), "JKK perusahaan");
        validateNotNegative(payload.getJkmPerusahaanReq(), "JKM perusahaan");
        validateNotNegative(payload.getJpkPerusahaanReq(), "JPK perusahaan");
        validateNotNegative(payload.getJhtKaryawanReq(), "JHT karyawan");
        validateNotNegative(payload.getJpKaryawanReq(), "JP karyawan");
        validateNotNegative(payload.getIuranPensiunReq(), "Iuran pensiun");
    }

    private void validateNotNegative(BigDecimal value, String fieldName) throws Exception {
        if (value != null && value.compareTo(BigDecimal.ZERO) < 0) {
            throw new Exception(fieldName + " tidak boleh negatif");
        }
    }

    //Mapping entity → DTO + include nama karyawan & NIP
    private KomponenGajiRes toResponse(KomponenGaji komponenGaji) {
        KomponenGajiRes res = new KomponenGajiRes();
        Karyawan karyawan = komponenGaji.getKaryawan();

        res.setKomponenGajiIdRes(komponenGaji.getId());
        res.setKaryawanIdRes(karyawan != null ? karyawan.getId() : komponenGaji.getKaryawanId());
        res.setNamaKaryawanRes(karyawan != null ? karyawan.getNama() : "Karyawan tidak ditemukan");
        res.setNipRes(karyawan != null ? karyawan.getNip() : "-");
        res.setGajiPokokRes(komponenGaji.getGajiPokok());
        res.setTunjanganRes(komponenGaji.getTunjangan());
        res.setBonusRes(komponenGaji.getBonus());
        res.setJkkPerusahaanRes(komponenGaji.getJkkPerusahaan());
        res.setJkmPerusahaanRes(komponenGaji.getJkmPerusahaan());
        res.setJpkPerusahaanRes(komponenGaji.getJpkPerusahaan());
        res.setJhtKaryawanRes(komponenGaji.getJhtKaryawan());
        res.setJpKaryawanRes(komponenGaji.getJpKaryawan());
        res.setIuranPensiunRes(komponenGaji.getIuranPensiun());
        res.setMetodePph21Res(komponenGaji.getMetodePph21());

        return res;
    }
}
