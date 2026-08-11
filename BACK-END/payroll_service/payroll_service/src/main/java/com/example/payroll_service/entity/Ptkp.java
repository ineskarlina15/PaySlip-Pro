package com.example.payroll_service.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name= "tbl_ptkp")
public class Ptkp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ptkp_id")
    private Integer id;

    @Column(name = "kode_ptkp", nullable = false, unique = true)
    private String kodePtkp;

    @Column(name = "nominal_ptkp", nullable = false)
    private BigDecimal nominalPtkp;

    @Column(name = "kategori_ter", nullable = false)
    private String kategoriTer;

    @Column(name = "is_active")
    private Boolean isActive;
    

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getKodePtkp() {
        return kodePtkp;
    }

    public void setKodePtkp(String kodePtkp) {
        this.kodePtkp = kodePtkp;
    }

    public String getKategoriTer() {
        return kategoriTer;
    }

    public void setKategoriPtkp(String kategoriPtkp) {
        this.kategoriTer = kategoriPtkp;
    }

    public BigDecimal getNominalPtkp() {
        return nominalPtkp;
    }

    public void setNominalPtkp(BigDecimal nominalPtkp) {
        this.nominalPtkp = nominalPtkp;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}
