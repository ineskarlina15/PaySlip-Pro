package com.example.payroll_service.service;

import org.springframework.stereotype.Service;

@Service
public interface EmailService {
    public void kirimEmailSlipGaji(Integer slipGajiId) throws Exception;
}
