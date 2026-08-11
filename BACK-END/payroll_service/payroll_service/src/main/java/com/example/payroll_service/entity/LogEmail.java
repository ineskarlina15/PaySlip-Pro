package com.example.payroll_service.entity;

import java.time.LocalDateTime;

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
@Table(name = "tbl_log_email")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LogEmail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_email_id")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "slip_gaji_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private SlipGaji slipGaji;

    @Column(name = "email_tujuan", nullable = false, length = 50)
    private String emailTujuan;

    @Column(length = 30)
    private String status;

    @Column(name = "sent_at")
    private LocalDateTime sentAt;
}
/* > LogEmail.java digunakan untuk mencatat riwayat pengiriman
  > slip gaji melalui email, termasuk slip gaji yang dikirim,
  > email tujuan, status pengiriman, dan waktu pengiriman.
 */