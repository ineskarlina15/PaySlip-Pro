package com.example.payroll_service.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.payroll_service.payload.req.SlipGajiReq;
import com.example.payroll_service.payload.res.SlipGajiRes;

@Service
public interface SlipGajiService {
    public List<SlipGajiRes> getDataSlipGaji() throws Exception;
    public SlipGajiRes getDataSlipGajiById(Integer slipGajiId) throws Exception;
    public List<SlipGajiRes> searchDataSlipGaji(String keyword, Integer karyawanId, Integer bulan, Integer tahun, Boolean statusKirimEmail) throws Exception;
    public List<SlipGajiRes> getDataSlipGajiByKaryawanId(Integer karyawanId) throws Exception;
    public List<SlipGajiRes> getDataSlipGajiByPeriodeId(Integer periodeId) throws Exception;
    public byte[] exportSlipGajiPdf(Integer slipGajiId) throws Exception;
    public void insertDataSlipGaji(SlipGajiReq payload) throws Exception;
    public void updateDataSlipGaji(Integer slipGajiId,SlipGajiReq payload) throws Exception;
    public void deleteDataSlipGaji(Integer slipGajiId) throws Exception;
}
