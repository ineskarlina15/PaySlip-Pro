package com.example.auth_gateway_service.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.example.auth_gateway_service.utility.JwtFilter;

import jakarta.servlet.http.HttpServletResponse;

/* Fungsinya:

  - mengatur endpoint mana yang bebas diakses,
  - mengatur endpoint mana yang wajib login,
  - memasang JwtFilter,
  - mengatur session menjadi stateless,
  - mengatur response jika unauthorized atau forbidden,
  - menyediakan PasswordEncoder.
*/

@Configuration(proxyBeanMethods = false) /* proxyBeanMethods = false => artinya Spring tidak membuat proxy khusus untuk method-method @Bean di class ini. */
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    private final JwtFilter jwtFilter; 

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception{
        http.csrf(csrf -> csrf.disable())

            /* Artinya endpoint tersebut bisa diakses tanpa token. jadi user boleh register, login tanpa harus punya JWT */
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/auth/register",
                    "/api/auth/login",
                    "/login",
                    "/css/**",
                    "/js/**",
                    "/images/**"
                ).permitAll()

                .anyRequest().authenticated()
        )
        .sessionManagement(session -> 
            session.sessionCreationPolicy(SessionCreationPolicy.STATELESS) /*  Artinya backend tidak menyimpan session login di server. Sistem memakai JWT, jadi setiap request harus membawa token sendiri.*/
        ) 
        .addFilterBefore(
            jwtFilter,   /*  Artinya JwtFilter dipasang sebelum filter login bawaan Spring Security. Jadi token dicek dulu sebelum request masuk ke controller. */
            UsernamePasswordAuthenticationFilter.class
        )  
        .exceptionHandling(exception -> exception
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"error\":\"Unauthorized\"}");
                        })

                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"error\":\"Access Denied\"}");
                        })
        );
        return http.build();
    }
    
    /*Ini untuk mengenkripsi password sebelum disimpan ke database. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException("Autentikasi auth_service menggunakan endpoint login dan JWT");
        };
    }
}

/* 
  > SecurityConfig mengatur keamanan auth service. Endpoint login dan
  > register dibuka untuk umum, sedangkan endpoint lain wajib
  > menggunakan JWT. Service ini memakai sistem stateless, sehingga
  > status login tidak disimpan di server, tetapi dibawa melalui
  > token.
*/