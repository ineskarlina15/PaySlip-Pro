package com.example.auth_gateway_service.utility;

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
public class JwtFilter extends OncePerRequestFilter {
    private final JwtUtil jwtUtil;

    public JwtFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    //method ini otomatis dijalankan setiap ada request masuk
    @Override
    protected void doFilterInternal(
            HttpServletRequest request, //data request dari client
            HttpServletResponse response, //data response ke client
            FilterChain filterChain //untuk meneruskan request ke proses berikutnya
    )throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            
            /*  Karena string:Bearer
                jumlahnya 7 karakter, termasuk spasi.
                Jadi yang diambil hanya tokennya saja. */
            String token = authHeader.substring(7);

            if (jwtUtil.isValid(token)) {

                String username = jwtUtil.extractUsername(token);
                String email = jwtUtil.extractEmail(token);
                Integer userId = jwtUtil.extractUserId(token);
                String role = jwtUtil.extractRole(token);

                //Spring Security butuh object authentication untuk menandai bahwa user sudah login.
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(
                                email == null ? username : email, //ternary
                                userId, // Ini disimpan sebagai credentials. Di project ini, credentials dipakai untuk menyimpan ID user.
                                List.of(new SimpleGrantedAuthority("ROLE_" + role))
                        );
                // Kode ini menambahkan detail request ke object authentication.
                auth.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(auth);
            } 
        }
            filterChain.doFilter(request, response); /*meneruskan request ke filter berikutnya atau ke controller. */
    }
}

/*JwtFilter adalah filter yang berjalan pada setiap request untuk mengecek apakah client membawa JWT token di header Authorization.
  Jika token valid, filter mengambil data user dan role dari token, lalu menyimpannya ke SecurityContextHolder. Dengan begitu, Spring
  Security mengenali user sebagai user yang sudah login dan bisa mengecek hak akses berdasarkan role. */