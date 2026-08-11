package com.example.payroll_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.DetailPph21;

@Repository
public interface DetailPph21Repository extends JpaRepository<DetailPph21, Integer>{
    public List<DetailPph21> findBySlipGajiId(Integer slipGajiId);

}
