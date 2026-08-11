package com.example.payroll_service.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.example.payroll_service.utility.JwtFilter;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableMethodSecurity /* @EnableMethodSecurity mengaktifkan security berbasis method, misalnya @PreAuthorize di controller/service. */
public class SecurityConfig {
    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    //membuat aturan keamanan http
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth // Artinya semua endpoint payroll wajib login.
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> // Artinya payroll service tidak menyimpan session login.
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            ) 
            .addFilterBefore( // Artinya setiap request akan melewati JwtFilter dulu untuk validasi token.
                jwtFilter,
                UsernamePasswordAuthenticationFilter.class
            )
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"message\":\"Unauthorized\",\"data\":null}");
                })
                /* Jika token valid tetapi role user tidak sesuai, payroll service mengembalikan response 403 Access Denied.    */
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"message\":\"Access Denied\",\"data\":null}");
                })
            );

        return http.build();
    }

    /*  PasswordEncoder disediakan sebagai bean BCrypt, walaupun proses login utama dilakukan di auth service. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /* UserDetailsService di payroll service tidak digunakan untuk login manual.
     Service ini sengaja dibuat melempar exception karena autentikasi dilakukan menggunakan JWT dari auth service. */
    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException("Autentikasi payroll_service menggunakan JWT dari auth_service");
        };
    }
}
