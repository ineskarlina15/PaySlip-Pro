package com.example.payroll_service.utility;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter { //OncePerRequestFilter : filter ini dijalankan satu kali untuk setiap request
    private final JwtUtil jwtUtil;

    public JwtFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, //Berisi data request dari client, termasuk header.
            HttpServletResponse response, //Berisi response yang akan dikirim ke client
            FilterChain filterChain //untuk meneruskan request ke proses berikutnya
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7); //substring(7) digunakan untuk membuang teks Bearer  sehingga yang tersisa hanya JWT token.

            if (jwtUtil.isValid(token)) {
                String username = jwtUtil.extractUsername(token);
                String email = jwtUtil.extractEmail(token);
                Integer userId = jwtUtil.extractUserId(token);
                String role = jwtUtil.extractRole(token);

                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(
                                email == null ? username : email,
                                userId,
                                List.of(new SimpleGrantedAuthority("ROLE_" + role))
                        );

                auth.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(auth);
            }
        }

        filterChain.doFilter(request, response);
    }
}

/*  > JwtFilter adalah filter yang memproses JWT pada setiap request
  > payroll service. Filter mengambil token dari header
  > Authorization, memvalidasinya melalui JwtUtil, lalu mengambil
  > data user seperti username, email, userId, dan role. Jika token
  > valid, filter membuat authentication dan menyimpannya ke
  > SecurityContextHolder. Setelah itu Spring Security bisa
  > menentukan apakah user boleh mengakses endpoint berdasarkan role.
 */