package com.example.payroll_service.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.ConstraintMode;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.NotFound;
import org.hibernate.annotations.NotFoundAction;

@Entity
@Table(name = "tbl_komponen_gaji")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KomponenGaji {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "komponen_gaji_id")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "karyawan_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    @NotFound(action = NotFoundAction.IGNORE)
    private Karyawan karyawan;

    @Column(name = "karyawan_id", insertable = false, updatable = false)
    private Integer karyawanId;

    @Column(name = "gaji_pokok", nullable = false)
    private BigDecimal gajiPokok;

    @Column(name = "tunjangan", nullable = false)
    private BigDecimal tunjangan;

    @Column(name = "bonus")
    private BigDecimal bonus;

    @Column(name = "jkk_perusahaan")
    private BigDecimal jkkPerusahaan;

    @Column(name = "jkm_perusahaan")
    private BigDecimal jkmPerusahaan;

    @Column(name = "jpk_perusahaan")
    private BigDecimal jpkPerusahaan;

    @Column(name = "jht_karyawan")
    private BigDecimal jhtKaryawan;

    @Column(name = "jp_karyawan")
    private BigDecimal jpKaryawan;

    @Column(name = "iuran_pensiun")
    private BigDecimal iuranPensiun;

    @Column(name = "metode_pph21", nullable = false, length = 15)
    private String metodePph21;

}
