package com.example.payroll_service.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "tbl_periode_gaji")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PeriodeGaji {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "periode_id")
    private Integer id;
    @Column(name = "bulan", nullable = false)
    private Integer bulan;
    @Column(name = "tahun", nullable = false)
    private Integer tahun;
    @Column(name = "status",nullable = false, length = 20)
    private String status;
}
