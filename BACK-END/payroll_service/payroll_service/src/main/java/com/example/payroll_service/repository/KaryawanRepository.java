package com.example.payroll_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.Karyawan;

@Repository
public interface KaryawanRepository extends JpaRepository<Karyawan, Integer>{
    public Optional<Karyawan> findByNip(String nip);
    public Optional<Karyawan> findByEmail(String email);   
    public Optional<Karyawan> findByUserId(Integer userId);
    public boolean existsByNip(String nip);
    public boolean existsByEmail(String email);

    @Query("""
            SELECT k FROM Karyawan k
            WHERE LOWER(k.nama) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(k.nip) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(k.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(k.npwp) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(k.jabatan) LIKE LOWER(CONCAT('%', :keyword, '%'))
            """)
    public List<Karyawan> searchKaryawan(@Param("keyword") String keyword);
    
}
