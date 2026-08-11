package com.example.payroll_service.utility;

import java.nio.charset.StandardCharsets;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {
    private final String SECRET = "PAYSLIPPRO2026JWTSECRETKEY123456"; //harus sama dengan di auth_service

    /*
        SECRET.getBytes(StandardCharsets.UTF_8)
        Mengubah secret string menjadi byte.
        Keys.hmacShaKeyFor(...)
        Membuat key HMAC untuk algoritma JWT. */
    private SecretKey getKey() {
        return Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }
    //extractUsername() digunakan untuk mengambil username dari subject JWT.
    public String extractUsername(String token) {
        Claims claims = getClaims(token);
        return claims.getSubject();
    }

    //extractRole() digunakan untuk mengambil role user dari token,agar payroll service bisa membatasi akses berdasarkan role.
    public String extractRole(String token) {
        Claims claims = getClaims(token);
        return claims.get("role", String.class);
    }

    //extractEmail() digunakan untuk mengambil email user dari token sebagai identitas user yang sedang login.
    public String extractEmail(String token) {
        Claims claims = getClaims(token);
        return claims.get("email", String.class);
    }

    //extractUserId() digunakan untuk mengambil ID user dari token JWT.
    public Integer extractUserId(String token) {
        Claims claims = getClaims(token);
        return claims.get("userId", Integer.class);
    }

    /*isValid() digunakan untuk mengecek apakah token JWT valid. Jika
        > token bisa dibaca dan diverifikasi, maka hasilnya true. Jika
        > token rusak, expired, atau signature tidak cocok, maka hasilnya
        > false */
    public boolean isValid(String token) {
        try {
            getClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private Claims getClaims(String token) {
        return Jwts.parser() // Membuat parser JWT.
                .verifyWith(getKey()) //Memverifikasi token menggunakan secret key.
                .build() //membangun parser
                .parseSignedClaims(token) //membaca token yang sudah ditandatangani
                .getPayload(); //mengambil isi token atau claims
    }
}
