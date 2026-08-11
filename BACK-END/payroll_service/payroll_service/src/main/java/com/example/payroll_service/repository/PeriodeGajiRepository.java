package com.example.payroll_service.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.PeriodeGaji;

@Repository
public interface PeriodeGajiRepository extends JpaRepository<PeriodeGaji, Integer> {
    public Optional<PeriodeGaji> findByBulanAndTahun(Integer bulan, Integer tahun);
    public Boolean existsByBulanAndTahun(Integer bulan, Integer tahun);   
}
