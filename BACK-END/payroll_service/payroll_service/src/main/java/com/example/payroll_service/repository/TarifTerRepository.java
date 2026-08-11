package com.example.payroll_service.repository;

import java.math.BigDecimal;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.TarifTer;

@Repository
public interface TarifTerRepository extends JpaRepository<TarifTer, Integer> {
    public Optional<TarifTer> findByKategoriAndPenghasilanMinLessThanEqualAndPenghasilanMaxGreaterThanEqual(
        String kategori,BigDecimal penghasilanMin,BigDecimal penghasilanMax
    );
}
