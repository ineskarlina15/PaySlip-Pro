package com.example.auth_gateway_service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.auth_gateway_service.payload.req.UserReq;
import com.example.auth_gateway_service.service.UserService;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@Validated
public class UserController {
    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<?> getAll(){
        return userService.getAll();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable @Positive(message = "Id user tidak valid") Integer id) {
        return userService.getById(id);
    }
    
    @PostMapping
    public ResponseEntity<?> create(@Validated(UserReq.Create.class) @RequestBody UserReq request) {
        return userService.create(request);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable @Positive(message = "Id user tidak valid") Integer id, @Validated(UserReq.Update.class) @RequestBody UserReq request) {
        return userService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable @Positive(message = "Id user tidak valid") Integer id) {
        return userService.delete(id);
    }
}

/*  > UserController adalah controller untuk manajemen user. Semua
  > endpoint di controller ini diawali dengan /api/users dan hanya
  > dapat diakses oleh role SUPER_ADMIN karena menggunakan
  > @PreAuthorize("hasRole('SUPER_ADMIN')"). Controller ini
  > menyediakan fitur get all user, get user by ID, create user,
  > update user, dan delete user. Semua logic diproses di
  > UserService, sehingga controller hanya bertugas menerima request
  > dan mengembalikan response. */