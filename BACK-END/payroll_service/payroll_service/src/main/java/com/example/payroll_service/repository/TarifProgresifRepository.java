package com.example.payroll_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.TarifProgresif;

@Repository
public interface TarifProgresifRepository extends JpaRepository<TarifProgresif, Integer> {
    public List<TarifProgresif> findByIsActiveTrueOrderByPkpMinAsc();
}
