package com.example.payroll_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.KomponenGaji;
import java.util.Optional;


@Repository
public interface KomponenGajiRepository extends JpaRepository<KomponenGaji, Integer>{
    public Optional<KomponenGaji> findByKaryawanId(Integer karyawanId);
    public Boolean existsByKaryawanId(Integer karyawanId);
    
}
