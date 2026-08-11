package com.example.payroll_service.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tbl_tarif_progresif")
public class TarifProgresif {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "tarif_progresif_id")
    private Integer id;

    @Column(name = "pkp_min")
    private BigDecimal pkpMin;

    @Column(name = "pkp_max")
    private BigDecimal pkpMax;

    @Column(name = "tarif_persen")
    private Float tarifPersen;

    @Column(name = "is_active")
    private Boolean isActive;

    public Integer getId() {
        return id;
    }

    public BigDecimal getPkpMin() {
        return pkpMin;
    }

    public BigDecimal getPkpMax() {
        return pkpMax;
    }

    public Float getTarifPersen() {
        return tarifPersen;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public void setPkpMin(BigDecimal pkpMin) {
        this.pkpMin = pkpMin;
    }

    public void setPkpMax(BigDecimal pkpMax) {
        this.pkpMax = pkpMax;
    }

    public void setTarifPersen(Float tarifPersen) {
        this.tarifPersen = tarifPersen;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
    
}
