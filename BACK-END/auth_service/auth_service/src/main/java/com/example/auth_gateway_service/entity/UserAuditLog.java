package com.example.auth_gateway_service.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/*Fungsi file ini adalah menyimpan riwayat perubahan atau aktivitas
  pada user.*/
@Entity
@Table(name = "tbl_user_audit_log")
public class UserAuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "audit_log_id")
    private Integer id;

    @Column(name = "action", nullable = false, length = 30)
    private String action;

    @Column(name = "target_user_id")
    private Integer targetUserId;

    @Column(name = "target_username", length = 100)
    private String targetUsername;

    @Column(name = "old_role_code", length = 50)
    private String oldRoleCode;

    @Column(name = "new_role_code", length = 50)
    private String newRoleCode;

    @Column(name = "performed_by", length = 100)
    private String performedBy;

    @Column(name = "description", length = 255)
    private String description;

    @Column(name = "performed_at")
    private LocalDateTime performedAt;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Integer getTargetUserId() {
        return targetUserId;
    }

    public void setTargetUserId(Integer targetUserId) {
        this.targetUserId = targetUserId;
    }

    public String getTargetUsername() {
        return targetUsername;
    }

    public void setTargetUsername(String targetUsername) {
        this.targetUsername = targetUsername;
    }

    public String getOldRoleCode() {
        return oldRoleCode;
    }

    public void setOldRoleCode(String oldRoleCode) {
        this.oldRoleCode = oldRoleCode;
    }

    public String getNewRoleCode() {
        return newRoleCode;
    }

    public void setNewRoleCode(String newRoleCode) {
        this.newRoleCode = newRoleCode;
    }

    public String getPerformedBy() {
        return performedBy;
    }

    public void setPerformedBy(String performedBy) {
        this.performedBy = performedBy;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getPerformedAt() {
        return performedAt;
    }

    public void setPerformedAt(LocalDateTime performedAt) {
        this.performedAt = performedAt;
    }
}

/* > UserAuditLog.java adalah entity untuk menyimpan riwayat aktivitas
  > manajemen user. File ini mencatat aksi yang dilakukan, user yang
  > terkena aksi, perubahan role jika ada, siapa yang melakukan aksi,
  > deskripsi, dan waktu aksi dilakukan. */