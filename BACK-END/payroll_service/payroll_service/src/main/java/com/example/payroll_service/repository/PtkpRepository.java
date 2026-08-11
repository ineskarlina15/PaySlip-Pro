package com.example.payroll_service.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.Ptkp;

@Repository
public interface PtkpRepository extends JpaRepository<Ptkp, Integer>{
    public Optional<Ptkp> findByKodePtkp(String kodePtkp);
}
