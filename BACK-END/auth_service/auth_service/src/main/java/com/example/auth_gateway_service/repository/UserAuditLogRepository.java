package com.example.auth_gateway_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.auth_gateway_service.entity.UserAuditLog;

// Fungsi utamanya adalah menyimpan data log aktivitas user.
@Repository
public interface UserAuditLogRepository extends JpaRepository<UserAuditLog, Integer> {
}
