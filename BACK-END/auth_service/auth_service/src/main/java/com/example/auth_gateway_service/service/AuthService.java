package com.example.auth_gateway_service.service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.example.auth_gateway_service.payload.req.LoginReq;
import com.example.auth_gateway_service.payload.req.RegisterReq;

@Service
public interface AuthService {
    public ResponseEntity<?> register(RegisterReq registerReq);
    public ResponseEntity<?> login(LoginReq loginReq);
}

/*  > AuthService adalah interface yang mendefinisikan kontrak method
  > untuk proses autentikasi, yaitu register dan login. Implementasi
  > logic sebenarnya berada di AuthServiceImpl. */