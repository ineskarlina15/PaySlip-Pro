package com.example.payroll_service.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.payroll_service.payload.req.KomponenGajiReq;
import com.example.payroll_service.payload.res.KomponenGajiRes;

@Service
public interface KomponenGajiService {
    public List<KomponenGajiRes> getDataKomponenGaji() throws Exception;
    public KomponenGajiRes getDataKomponenGajiById(Integer komponenGajiId) throws Exception;
    public void insertDataKomponenGaji(KomponenGajiReq payload) throws Exception;
    public void updateDataKomponenGaji(Integer komponenGajiId,KomponenGajiReq payload) throws Exception;
    public void deleteDataKomponenGaji(Integer komponenGajiId) throws Exception;
}
