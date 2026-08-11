package com.example.auth_gateway_service.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.auth_gateway_service.payload.req.LoginReq;
import com.example.auth_gateway_service.payload.req.RegisterReq;
import com.example.auth_gateway_service.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@Validated
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterReq request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginReq request) {
        return authService.login(request);
    }

    /*Endpoint check-token digunakan untuk mengecek authentication yang 
    sedang tersimpan di SecurityContextHolder setelah token diproses oleh JwtFilter. */
    @GetMapping("/check-token")
    public Object checkToken() {
        return org.springframework.security.core.context.SecurityContextHolder
                .getContext()
                .getAuthentication();
    }

    //memastikan apakah token yang di simpan masih valid atau tidak
    @GetMapping("/validate-token")
    public ResponseEntity<?> validateToken() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Map<String, Object> data = new HashMap<>();
        data.put("valid", auth != null && auth.isAuthenticated());
        return ResponseEntity.ok(apiSuccess("Token valid", data));
    }
    //Fungsinya untuk mengambil profil user yang sedang login.
    @GetMapping("/profile")
    public ResponseEntity<?> profile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Map<String, Object> data = new HashMap<>();
        data.put("userId", auth.getCredentials());
        data.put("email", auth.getName());
        data.put("role", auth.getAuthorities().stream()
                .findFirst()
                .map(authority -> authority.getAuthority().replace("ROLE_", ""))
                .orElse(null));
        return ResponseEntity.ok(apiSuccess("Profile berhasil diambil", data));
    }

    /*Method apiSuccess() digunakan untuk menyamakan format response sukses di beberapa endpoint dalam AuthController */
    private Map<String, Object> apiSuccess(String message, Object data) {
        Map<String, Object> res = new HashMap<>();
        res.put("success", true);
        res.put("message", message);
        res.put("data", data);
        return res;
    }
}

/*> AuthController adalah controller untuk fitur autentikasi. File
  > ini menyediakan endpoint register, login, check token, validate
  > token, dan profile. Untuk register dan login, controller
  > meneruskan request ke AuthService. Sedangkan untuk validasi token
  > dan profile, controller membaca data user dari
  > SecurityContextHolder, yang sebelumnya diisi oleh JwtFilter saat
  > token berhasil divalidasi. 
*/