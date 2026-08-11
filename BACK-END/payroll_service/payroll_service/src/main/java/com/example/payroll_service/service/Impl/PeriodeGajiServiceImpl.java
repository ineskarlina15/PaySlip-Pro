package com.example.payroll_service.service.Impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.PeriodeGaji;
import com.example.payroll_service.payload.req.PeriodeGajiReq;
import com.example.payroll_service.payload.res.PeriodeGajiRes;
import com.example.payroll_service.repository.PeriodeGajiRepository;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.service.PeriodeGajiService;

@Service
public class PeriodeGajiServiceImpl implements PeriodeGajiService{
    @Autowired
    PeriodeGajiRepository periodeGajiRepository;

    @Autowired
    SlipGajiRepository slipGajiRepository;

    @Override
    public List<PeriodeGajiRes> getDataPeriodeGaji() throws Exception {
        List<PeriodeGaji> listPeriodeGaji = periodeGajiRepository.findAll();
        List<PeriodeGajiRes> result = new ArrayList<>();

        for (PeriodeGaji periodeGaji : listPeriodeGaji) {
            PeriodeGajiRes res = new PeriodeGajiRes();

            res.setPeriodeIdRes(periodeGaji.getId());
            res.setBulanRes(periodeGaji.getBulan());
            res.setTahunRes(periodeGaji.getTahun());
            res.setStatusRes(periodeGaji.getStatus());

            result.add(res);
        }

        return result;
    }

    @Override
    public PeriodeGajiRes getDataPeriodeGajiById(Integer periodeId) throws Exception {
        PeriodeGaji periodeGaji = periodeGajiRepository.findById(periodeId).orElse(null);

        if (periodeGaji == null) {
            throw new Exception("Data periode gaji tidak ditemukan");
        }

        PeriodeGajiRes res = new PeriodeGajiRes();

        res.setPeriodeIdRes(periodeGaji.getId());
        res.setBulanRes(periodeGaji.getBulan());
        res.setTahunRes(periodeGaji.getTahun());
        res.setStatusRes(periodeGaji.getStatus());

        return res;
    }

    @Override
    public void insertDataPeriodeGaji(PeriodeGajiReq payload) throws Exception {
        if (periodeGajiRepository.existsByBulanAndTahun(
                payload.getBulanReq(),
                payload.getTahunReq()
        )) {
            throw new Exception("Periode gaji sudah tersedia");
        }

        PeriodeGaji periodeGaji = new PeriodeGaji();

        periodeGaji.setBulan(payload.getBulanReq());
        periodeGaji.setTahun(payload.getTahunReq());
        periodeGaji.setStatus(payload.getStatusReq());

        periodeGajiRepository.save(periodeGaji);
    }

    @Override
    public void updateDataPeriodeGaji(
            Integer periodeId,
            PeriodeGajiReq payload
    ) throws Exception {
        PeriodeGaji periodeGaji = periodeGajiRepository.findById(periodeId).orElse(null);

        if (periodeGaji == null) {
            throw new Exception("Data periode gaji tidak ditemukan");
        }

        if (periodeGajiRepository.existsByBulanAndTahun(payload.getBulanReq(),payload.getTahunReq())
                && (!periodeGaji.getBulan().equals(payload.getBulanReq())
                || !periodeGaji.getTahun().equals(payload.getTahunReq()))) {
            throw new Exception("Periode gaji sudah tersedia");
        }

        periodeGaji.setBulan(payload.getBulanReq());
        periodeGaji.setTahun(payload.getTahunReq());
        periodeGaji.setStatus(payload.getStatusReq());

        periodeGajiRepository.save(periodeGaji);
    }

    // Cegah hapus jika slipGajiRepository.findByPeriodeGajiId() tidak kosong (referential integrity)
    @Override
    public void deleteDataPeriodeGaji(Integer periodeId) throws Exception {
        PeriodeGaji periodeGaji = periodeGajiRepository.findById(periodeId).orElse(null);

        if (periodeGaji == null) {
            throw new Exception("Data periode gaji tidak ditemukan");
        }

        if (!slipGajiRepository.findByPeriodeGajiId(periodeId).isEmpty()) {
            throw new Exception("Periode gaji tidak dapat dihapus karena sudah digunakan pada slip gaji");
        }

        periodeGajiRepository.delete(periodeGaji);
    }

}
