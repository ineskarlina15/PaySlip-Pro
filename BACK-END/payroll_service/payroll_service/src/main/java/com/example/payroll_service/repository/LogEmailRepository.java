package com.example.payroll_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.LogEmail;

@Repository
public interface LogEmailRepository extends JpaRepository<LogEmail, Integer> {
    public List<LogEmail> findBySlipGajiId(Integer slipGajiId);
}
