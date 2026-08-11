package com.example.auth_gateway_service.payload.res;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthRes {
    private String token;
    private String username;
    private String email;
    private String role;
}
/* > AuthRes adalah bentuk response autentikasi yang berisi token JWT
  > dan informasi user seperti username, email, dan role.
 */