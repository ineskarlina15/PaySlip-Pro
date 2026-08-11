package com.example.payroll_service.entity;

import java.math.BigDecimal;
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

import org.hibernate.annotations.NotFound;
import org.hibernate.annotations.NotFoundAction;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "tbl_slip_gaji")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SlipGaji {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "slip_gaji_id")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "periode_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private PeriodeGaji periodeGaji;

    @ManyToOne
    @NotFound(action = NotFoundAction.IGNORE) //Jika referensi karyawan tidak ditemukan di database, jangan lempar error — cukup set nilainya jadi null."
    @JoinColumn(name = "karyawan_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private Karyawan karyawan;

    @Column(name = "gaji_pokok", nullable = false)
    private BigDecimal gajiPokok;

    @Column(name = "tunjangan_jabatan")
    private BigDecimal tunjanganJabatan;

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

    @Column(name = "gaji_bruto", nullable = false)
    private BigDecimal gajiBruto;

    @Column(name = "pengurang_pajak")
    private BigDecimal pengurangPajak;

    @Column(name = "penghasilan_neto")
    private BigDecimal penghasilanNeto;

    @Column(name = "metode_pph21", nullable = false, length = 15)
    private String metodePph21;

    @Column(name = "skema_pph21", nullable = false, length = 15)
    private String skemaPph21;

    @Column(name = "kategori_ter", length = 1)
    private String kategoriTer;

    @Column(name = "tarif_pph21")
    private BigDecimal tarifPph21;

    @Column(name = "pph21")
    private BigDecimal pph21;

    @Column(name = "pph21_ditanggung_siapa", length = 20)
    private String pph21DitanggungSiapa;

    @Column(name = "gross_up_tambahan")
    private BigDecimal grossUpTambahan;

    @Column(name = "take_home_pay", nullable = false)
    private BigDecimal takeHomePay;

    @Column(name = "total_beban_perusahaan")
    private BigDecimal totalBebanPerusahaan;

    @Column(name = "pdf_path")
    private String pdfPath;

    @Column(name = "status_kirim_email")
    private Boolean statusKirimEmail;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
}
