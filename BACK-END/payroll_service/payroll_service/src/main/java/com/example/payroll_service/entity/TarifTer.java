package com.example.payroll_service.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name= "tbl_tarif_ter")
public class TarifTer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "tarif_ter_id")
    private Integer id;

    @Column(name = "kategori", nullable = false)
    private String kategori;

    @Column(name = "penghasilan_min")
    private BigDecimal penghasilanMin;

    @Column(name = "penghasilan_max")
    private BigDecimal penghasilanMax;

    @Column(name = "tarif", nullable = false)
    private Float tarif;

    @Column(name = "is_active")
    private Boolean isActive;

    public Integer getId() {
        return id;
    }
    public String getKategori() {
        return kategori;
    }

    public BigDecimal getPenghasilanMin() {
        return penghasilanMin;
    }

    public BigDecimal getPenghasilanMax() {
        return penghasilanMax;
    }

    public Float getTarif() {
        return tarif;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public void setKategori(String kategori) {
        this.kategori = kategori;
    }

    public void setPenghasilanMin(BigDecimal penghasilanMin) {
        this.penghasilanMin = penghasilanMin;
    }

    public void setPenghasilanMax(BigDecimal penghasilanMax) {
        this.penghasilanMax = penghasilanMax;
    }

    public void setTarif(Float tarif) {
        this.tarif = tarif;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}
