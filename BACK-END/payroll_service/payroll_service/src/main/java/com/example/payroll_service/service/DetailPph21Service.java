package com.example.payroll_service.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.payroll_service.payload.res.DetailPph21Res;

@Service
public interface DetailPph21Service {
    public List<DetailPph21Res> getDataDetailPph21BySlipGajiId(Integer slipGajiId) throws Exception;
}
