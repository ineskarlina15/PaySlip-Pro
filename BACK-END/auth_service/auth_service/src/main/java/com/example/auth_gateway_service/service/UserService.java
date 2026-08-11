package com.example.auth_gateway_service.service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.example.auth_gateway_service.payload.req.UserReq;

@Service
public interface UserService {
    public ResponseEntity<?> getAll();
    public ResponseEntity<?> getById(Integer id);
    public ResponseEntity<?> create(UserReq userReq);
    public ResponseEntity<?> update(Integer id, UserReq userReq);
    public ResponseEntity<?> delete(Integer id);
}

/* > UserService adalah interface untuk fitur manajemen user. Method-
  > method di dalamnya dipanggil oleh UserController, sedangkan logic
  > detailnya berada di UserServiceImpl. */