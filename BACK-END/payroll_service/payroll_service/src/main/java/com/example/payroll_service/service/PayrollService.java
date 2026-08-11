package com.example.payroll_service.service;

import org.springframework.stereotype.Service;

import com.example.payroll_service.payload.req.PayrollReq;
import com.example.payroll_service.payload.res.PayrollRes;

@Service
public interface PayrollService {
    public PayrollRes generatePayroll(PayrollReq payload) throws Exception;
}
