package com.example.auth_gateway_service.service.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.auth_gateway_service.entity.Role;
import com.example.auth_gateway_service.entity.User;
import com.example.auth_gateway_service.entity.UserAuditLog;
import com.example.auth_gateway_service.payload.req.UserReq;
import com.example.auth_gateway_service.payload.res.UserRes;
import com.example.auth_gateway_service.repository.RoleRepository;
import com.example.auth_gateway_service.repository.UserAuditLogRepository;
import com.example.auth_gateway_service.repository.UserRepository;
import com.example.auth_gateway_service.utility.Message;
import com.example.auth_gateway_service.service.UserService;

@Service
public class UserServiceImpl  implements UserService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserAuditLogRepository userAuditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final Message message;

    public UserServiceImpl(
        UserRepository userRepository, 
        RoleRepository roleRepository, 
        UserAuditLogRepository userAuditLogRepository,
        PasswordEncoder passwordEncoder, 
        Message message
    ){
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userAuditLogRepository = userAuditLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.message = message;
    }

    @Override
    public ResponseEntity<?> getAll(){
        try {
            List<User> users = userRepository.findAll();
            List<UserRes> result = new ArrayList<>();
            
            for(User user : users){
                UserRes res = new UserRes(); //agar password tidak ikut ke fe
                res.setId(user.getId());
                res.setUsername(user.getUsername());
                res.setEmail(user.getEmail());
                res.setRoleCode(user.getRole().getRoleCode());
                res.setRoleName(user.getRole().getRoleName());
                res.setIsActive(user.getIsActive());

                result.add(res);
            }

            return message.getData("Data user berhasil diambil", result, 200);

        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);
        }
    }

    @Override
    public ResponseEntity<?> getById(Integer id){
        try {
            User user = userRepository.findById(id).orElse(null);
            if(user == null){
                return message.error("User tidak ditemukan", 400);
            }

            UserRes res = new UserRes();
            res.setId(user.getId());
            res.setUsername(user.getUsername());
            res.setEmail(user.getEmail());
            res.setRoleCode(user.getRole().getRoleCode());
            res.setRoleName(user.getRole().getRoleName());
            res.setIsActive(user.getIsActive());

            return message.getData("Detail user berhasil diambil", res, 200);

        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);
        }
    }

    @Override
    public ResponseEntity<?> create(UserReq userReq){
        try {
            if(userRepository.existsByUsername(userReq.getUsername())){
                return message.conflict("Username sudah digunakan", 409);
            }

            if(userRepository.existsByEmail(userReq.getEmail())){
                return message.conflict("Email sudah digunakan", 409);
            }

            Role role = roleRepository.findByRoleCode(userReq.getRoleCode()).orElse(null);
            
            if(role == null){
                return message.badReq("Role tidak ditemukan", 400);
            }

            if("SUPER_ADMIN".equals(role.getRoleCode()) ){
                return message.accessDenied(); //accessDenied itu method yang sudah dibuat di Message.java untuk menampilkan pesan akses ditolak
            }

            User user = new User();
            user.setUsername(userReq.getUsername());
            user.setEmail(userReq.getEmail());
            user.setPassword(passwordEncoder.encode(userReq.getPassword()));
            user.setRole(role);

            if(userReq.getIsActive() == null){ 
                user.setIsActive(true);
            } else {
                user.setIsActive(userReq.getIsActive());
            }

            User savedUser = userRepository.save(user);
            saveAuditLog(
                    "CREATE_USER",
                    savedUser,
                    null,
                    savedUser.getRole().getRoleCode(),
                    "User dibuat oleh SUPER_ADMIN"
            );

            return message.success("User berhasil dibuat", 200);

        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);
        }
    }

    @Override
    public ResponseEntity<?> update(Integer id, UserReq userReq){
        try {
            User user = userRepository.findById(id).orElse(null);
            if(user == null){
                return message.error("User tidak ditemukan", 400);
            }

            if(userRepository.existsByUsername(userReq.getUsername()) 
                    && !user.getUsername().equals(userReq.getUsername())){
                return message.conflict("Username sudah digunakan", 409);
            }

            if(userRepository.existsByEmail(userReq.getEmail()) 
                    && !user.getEmail().equals(userReq.getEmail())){
                return message.conflict("Email sudah digunakan", 409);
            }

            Role role = roleRepository.findByRoleCode(userReq.getRoleCode()).orElse(null);

            if(role == null){
                return message.badReq("Role tidak ditemukan", 400);
            }

            String oldRoleCode = user.getRole().getRoleCode();
            // Tidak boleh menaikkan user biasa menjadi SUPER_ADMIN
            if("SUPER_ADMIN".equals(role.getRoleCode()) && !"SUPER_ADMIN".equals(oldRoleCode)){
                return message.accessDenied();
            }
            //tidak boleh menurunkan role SUPER_ADMIN
            if("SUPER_ADMIN".equals(oldRoleCode) && !"SUPER_ADMIN".equals(role.getRoleCode())){
                return message.accessDenied();
            }

            user.setUsername(userReq.getUsername());
            user.setEmail(userReq.getEmail());
            user.setRole(role);

            if(userReq.getPassword() != null && !userReq.getPassword().isBlank()){
                user.setPassword(passwordEncoder.encode(userReq.getPassword()));
            }

            if(userReq.getIsActive() != null){
                user.setIsActive(userReq.getIsActive());
            }

            User savedUser = userRepository.save(user);
            saveAuditLog(
                    "UPDATE_USER",
                    savedUser,
                    oldRoleCode,
                    savedUser.getRole().getRoleCode(),
                    "User diperbarui oleh SUPER_ADMIN"
            );

            return message.success("User berhasil diperbarui", 200);

        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);
        }
    }
    // Fungsinya menonaktifkan user, bukan menghapus permanen.
    @Override
    public ResponseEntity<?> delete(Integer id){
        try {
            User user = userRepository.findById(id).orElse(null);
            if(user == null){
                return message.error("User tidak ditemukan", 400);
            }

            if("SUPER_ADMIN".equals(user.getRole().getRoleCode())){
                return message.accessDenied();
            }

            String oldRoleCode = user.getRole().getRoleCode();
            user.setIsActive(false); //soft delete nya
            User savedUser = userRepository.save(user);
            saveAuditLog(
                    "DEACTIVATE_USER",
                    savedUser,
                    oldRoleCode,
                    oldRoleCode,
                    "User dinonaktifkan oleh SUPER_ADMIN"
            );

            return message.success("User berhasil dinonaktifkan", 200);

        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);
        }
    }

    private void saveAuditLog(
            String action,
            User targetUser,
            String oldRoleCode,
            String newRoleCode,
            String description
    ) {
        UserAuditLog auditLog = new UserAuditLog();
        auditLog.setAction(action);
        auditLog.setTargetUserId(targetUser.getId());
        auditLog.setTargetUsername(targetUser.getUsername());
        auditLog.setOldRoleCode(oldRoleCode);
        auditLog.setNewRoleCode(newRoleCode);
        auditLog.setPerformedBy(getCurrentActor());
        auditLog.setDescription(description);
        auditLog.setPerformedAt(LocalDateTime.now());
        userAuditLogRepository.save(auditLog);
    }
    /*Method ini mengambil user yang sedang login dari SecurityContextHolder.
  Kalau tidak ada authentication, pelaku dianggap:SYSTEM */
    private String getCurrentActor() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            return "SYSTEM";
        }

        return authentication.getName();
    }
}
