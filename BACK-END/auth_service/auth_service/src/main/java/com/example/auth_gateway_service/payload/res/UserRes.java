package com.example.auth_gateway_service.payload.res;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserRes {
    private Integer id;
    private String username;
    private String email;
    private String roleCode;
    private String roleName;
    private Boolean isActive;
}
/*> UserRes digunakan sebagai response data user tanpa mengirim
  > password. Dengan begitu, data sensitif tetap aman dan frontend
  > hanya menerima informasi yang dibutuhkan.
 */