package com.example.auth_gateway_service.service.serviceImpl;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.auth_gateway_service.entity.Role;
import com.example.auth_gateway_service.entity.User;
import com.example.auth_gateway_service.payload.req.LoginReq;
import com.example.auth_gateway_service.payload.req.RegisterReq;
import com.example.auth_gateway_service.repository.RoleRepository;
import com.example.auth_gateway_service.repository.UserRepository;
import com.example.auth_gateway_service.service.AuthService;
import com.example.auth_gateway_service.utility.JwtUtil;
import com.example.auth_gateway_service.utility.Message;

@Service
public class AuthServiceImpl implements AuthService{
    private static final String DEFAULT_REGISTER_ROLE = "KARYAWAN";
    private static final String INVALID_LOGIN_MESSAGE = "Username atau password salah";

    private final UserRepository userRepository; //akses data user
    private final RoleRepository roleRepository; //akses data role
    private final PasswordEncoder passwordEncoder; //enkripsi dan validasi pw
    private final JwtUtil jwtUtil; //membuat token jwt
    private final Message message; //membuat format response

    public AuthServiceImpl(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, Message message) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.message = message;
    }

    @Override
    public ResponseEntity<?> register(RegisterReq registerReq) {
        try {
            String roleCode = registerReq.getRoleCode();
            if (roleCode == null || roleCode.isBlank()) {
                roleCode = DEFAULT_REGISTER_ROLE; //Kalau request tidak mengirim role, otomatis menjadi: KARYAWAN
            } else {
                roleCode = roleCode.trim().toUpperCase();
            }

            if (!DEFAULT_REGISTER_ROLE.equals(roleCode)) {
                return message.badReq("Register publik hanya boleh untuk role KARYAWAN", 400);
            }
            
            if (userRepository.existsByUsername(registerReq.getUsername())) {
                return message.conflict("Username sudah digunakan", 409);
            }

            if (userRepository.existsByEmail(registerReq.getEmail())) {
                return message.conflict("Email sudah digunakan", 409);
            }
            Role role = roleRepository.findByRoleCode(roleCode)
                    .orElse(null);

            if (role == null) {
                return message.badReq("Role tidak ditemukan", 400);
            }

            User user = new User();
            user.setUsername(registerReq.getUsername());
            user.setEmail(registerReq.getEmail());
            user.setPassword(passwordEncoder.encode(registerReq.getPassword()));
            user.setRole(role);
            user.setIsActive(true);

            userRepository.save(user);

            return message.success("Register berhasil", 200);
        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);
        }
    }

    @Override
    public ResponseEntity<?> login(LoginReq loginReq) {
        try {
            User user = userRepository.findByUsername(loginReq.getUsername())
                    .orElse(null);

            if (user == null) {
                return message.badReq(INVALID_LOGIN_MESSAGE, 400);
            }
            // matches() membandingkan password input dengan password terenkripsi di database.
            if (!passwordEncoder.matches(loginReq.getPassword(), user.getPassword())) {
                return message.badReq(INVALID_LOGIN_MESSAGE, 400);
            }

            if (!Boolean.TRUE.equals(user.getIsActive())) {
                return message.accessDenied();
            }
            String token = jwtUtil.generateToken(user);

            Map<String, Object> data = new HashMap<>();
            data.put("token", token);
            data.put("userId", user.getId());
            data.put("username", user.getUsername());
            data.put("email", user.getEmail());
            data.put("role", user.getRole().getRoleCode());

            return message.getData("Login berhasil", data, 200);

        } catch (Exception e) {
            e.printStackTrace();
            return message.error(e.getMessage(), 500);        }
    }
}
