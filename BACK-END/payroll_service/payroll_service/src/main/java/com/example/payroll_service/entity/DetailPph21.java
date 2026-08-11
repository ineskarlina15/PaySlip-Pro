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

@Entity
@Table(name = "tbl_detail_pph21")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DetailPph21 {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "detail_pph21_id")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "slip_gaji_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private SlipGaji slipGaji;

    @Column(name = "jenis_perhitungan", nullable = false, length = 30)
    private String jenisPerhitungan;

    @Column(name = "kategori_ter", length = 1)
    private String kategoriTer;

    @Column(name = "tarif")
    private BigDecimal tarif;

    @Column(name = "penghasilan_bruto")
    private BigDecimal penghasilanBruto;

    @Column(name = "penghasilan_neto")
    private BigDecimal penghasilanNeto;

    @Column(name = "ptkp")
    private BigDecimal ptkp;

    @Column(name = "pkp")
    private BigDecimal pkp;

    @Column(name = "pph21")
    private BigDecimal pph21;
}
