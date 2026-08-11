package com.example.auth_gateway_service.utility;

import java.security.Key;
import java.util.Date;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.stereotype.Component;

import com.example.auth_gateway_service.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;

@Component
public class JwtUtil {
    /*memastikan token memang dibuat oleh backend ini, bukan dibuat sembarangan oleh pihak lain. */
    private final String SECRET = 
        "PAYSLIPPRO2026JWTSECRETKEY123456"; 
    
    //masa berlaku token
    private final long EXPIRATION =
        1000 * 60 * 60 * 24; // 1000 ms × 60 detik × 60 menit × 24 jam = 1 hari

    /*Method getKey() digunakan untuk membuat secret key berdasarkan string rahasia, 
    lalu dipakai untuk menandatangani dan memvalidasi token JWT. */
    private Key getKey() {
        return new SecretKeySpec(
                SECRET.getBytes(),
                SignatureAlgorithm.HS256.getJcaName()
        );
    }

    /* Method generateToken() digunakan untuk membuat JWT token setelah user berhasil login. 
    Token ini berisi username, userId, email, role, waktu dibuat, dan waktu kadaluarsa. */
    public String generateToken(User user){
        return Jwts.builder()
                .subject(user.getUsername())

                .claim("userId", user.getId())

                .claim("email", user.getEmail())

                .claim(
                        "role",
                        user.getRole().getRoleCode()
                )
                //Menyimpan waktu token dibuat
                .issuedAt(new Date())

                //Menyimpan waktu token kadaluarsa.
                .expiration(
                        new Date(
                                System.currentTimeMillis()
                                        + EXPIRATION
                        )
                )

                .signWith(getKey()) // Menandatangani token menggunakan secret key.
                .compact(); //Mengubah semua data token menjadi string JWT.
    }

    //membaca username dari token
    public String extractUsername(String token){
         Claims claims = Jwts.parser()
                .verifyWith((SecretKey) getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.getSubject();
    }
    //mengambil role dari  token
    public String extractRole(String token){
        Claims claims = Jwts.parser()
                .verifyWith((SecretKey) getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.get("role", String.class);
    }

    public String extractEmail(String token) {

        Claims claims = Jwts.parser()
                .verifyWith((SecretKey) getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.get(
                "email",
                String.class
        );
    }

    public Integer extractUserId(String token) {
        Claims claims = Jwts.parser()
                .verifyWith((SecretKey) getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.get("userId", Integer.class);
    }
    //Method ini mengecek apakah token valid.
    public boolean isValid(String token) {

        try {

            Jwts.parser()
                    .verifyWith((SecretKey) getKey())
                    .build()
                    .parseClaimsJws(token);

            return true;

        } catch (Exception e) {

            return false;
        }
    }
}

/* JwtUtil adalah utility untuk mengelola JWT token. File ini membuat token saat login berhasil, 
menyimpan data user seperti username, userId, email, dan role ke dalam token, lalu menyediakan method untuk 
membaca dan memvalidasi token saat request berikutnya masuk. Token berlaku selama satu hari dan 
ditandatangani menggunakan secret key dengan algoritma HS256. */