package com.example.payroll_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.payroll_service.entity.SlipGaji;

@Repository
public interface SlipGajiRepository extends JpaRepository<SlipGaji, Integer> {
    public List<SlipGaji> findByKaryawanId(Integer karyawanId);
    public List<SlipGaji> findByPeriodeGajiId(Integer periodeId);
    public List<SlipGaji> findByStatusKirimEmailFalseOrStatusKirimEmailIsNull();
    public boolean existsByPeriodeGajiIdAndKaryawanId(Integer periodeId, Integer karyawanId);

    @Query("""
            SELECT s FROM SlipGaji s
            WHERE (:karyawanId IS NULL OR s.karyawan.id = :karyawanId)
              AND (:bulan IS NULL OR s.periodeGaji.bulan = :bulan)
              AND (:tahun IS NULL OR s.periodeGaji.tahun = :tahun)
              AND (:statusKirimEmail IS NULL OR s.statusKirimEmail = :statusKirimEmail)
              AND (
                    :keyword IS NULL OR :keyword = ''
                    OR LOWER(s.karyawan.nama) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(s.karyawan.nip) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(s.karyawan.jabatan) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(s.metodePph21) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(s.skemaPph21) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(s.kategoriTer) LIKE LOWER(CONCAT('%', :keyword, '%'))
              )
            """)
    public List<SlipGaji> searchSlipGaji(
            @Param("keyword") String keyword,
            @Param("karyawanId") Integer karyawanId,
            @Param("bulan") Integer bulan,
            @Param("tahun") Integer tahun,
            @Param("statusKirimEmail") Boolean statusKirimEmail
    );
}
