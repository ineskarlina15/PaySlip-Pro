package com.example.auth_gateway_service.payload.req;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginReq {
    @NotBlank(message = "Username wajib diisi")
    private String username;

    @NotBlank(message = "Password wajib diisi")
    private String password;
}
/*> LoginReq digunakan untuk menerima data login dari frontend, yaitu
  > username dan password. Keduanya wajib diisi karena menggunakan
  > anotasi @NotBlank. */