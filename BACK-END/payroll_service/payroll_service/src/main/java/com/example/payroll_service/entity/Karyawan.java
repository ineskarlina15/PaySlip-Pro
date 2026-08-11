package com.example.payroll_service.entity;

import java.time.LocalDate;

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

@Entity
@Table(name = "tbl_karyawan")
public class Karyawan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "karyawan_id")
    private Integer id;

    @Column(name = "users_id")
    private Integer userId;

    @ManyToOne
    @JoinColumn(name = "ptkp_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private Ptkp ptkp;

    @Column(nullable = false, unique = true, length = 18)
    private String nip;

    @Column(name = "nama", nullable = false, length = 100)
    private String nama;

    @Column(name = "email", nullable = false, length = 50)
    private String email;

    @Column(name = "npwp", length = 16)
    private String npwp;

    @Column(name = "punya_npwp", nullable = false)
    private Boolean punyaNpwp = true;

    @Column(name = "jabatan", nullable = false, length = 50)
    private String jabatan;

    @Column(name = "tanggal_masuk")
    private LocalDate tanggalMasuk;

    @Column(name = "status_karyawan", length = 50)
    private String statusKaryawan;

    @Column(name = "is_active")
    private Boolean isActive;

    public Integer getId() {
        return id;
    }
    public Integer getIdUser() {
        return userId;
    }
    public Ptkp getPtkp() {
        return ptkp;
    }
    public String getNip() {
        return nip;
    }
    public String getNama() {
        return nama;
    }
    public String getEmail() {
        return email;
    }
    public String getNpwp() {
        return npwp;
    }
    public Boolean getPunyaNpwp() {
        return punyaNpwp;
    }
    public String getJabatan() {
        return jabatan;
    }
    public LocalDate getTanggalMasuk() {
        return tanggalMasuk;
    }
    public String getStatusKaryawan() {
        return statusKaryawan;
    }
    public Boolean getIsActive(){
        return isActive;
    }
    public void setId(Integer id) {
        this.id = id;
    }
    public void setIdUser(Integer idUser) {
        this.userId = idUser;
    }
    public void setPtkp(Ptkp ptkp) {
        this.ptkp = ptkp;
    }
    public void setNip(String nip) {
        this.nip = nip;
    }
    public void setNama(String nama) {
        this.nama = nama;
    }
    public void setEmail(String email) {
        this.email = email;
    }
    public void setNpwp(String npwp) {
        this.npwp = npwp;
    }
    public void setPunyaNpwp(Boolean punyaNpwp) {
        this.punyaNpwp = punyaNpwp;
    }
    public void setJabatan(String jabatan) {
        this.jabatan = jabatan;
    }
    public void setTanggalMasuk(LocalDate tanggalMasuk) {
        this.tanggalMasuk = tanggalMasuk;
    }
    public void setStatusKaryawan(String statusKaryawan) {
        this.statusKaryawan = statusKaryawan;
    }
    public void setIsActive(Boolean isActive){
        this.isActive = isActive;
    }

}
