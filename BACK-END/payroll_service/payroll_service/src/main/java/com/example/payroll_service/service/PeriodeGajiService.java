package com.example.payroll_service.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.payroll_service.payload.req.PeriodeGajiReq;
import com.example.payroll_service.payload.res.PeriodeGajiRes;

@Service
public interface PeriodeGajiService {
    public List<PeriodeGajiRes> getDataPeriodeGaji()throws Exception;
    public PeriodeGajiRes getDataPeriodeGajiById(Integer periodeId) throws Exception;
    public void insertDataPeriodeGaji(PeriodeGajiReq payload) throws Exception;
    public void updateDataPeriodeGaji(Integer periodeId,PeriodeGajiReq payload) throws Exception;
    public void deleteDataPeriodeGaji(Integer periodeId) throws Exception;
}
