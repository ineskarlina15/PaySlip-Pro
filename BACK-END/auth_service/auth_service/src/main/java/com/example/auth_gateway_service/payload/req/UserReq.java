package com.example.auth_gateway_service.payload.req;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.groups.Default;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserReq {
    // Ini dipakai supaya validasi create dan update bisa berbeda.
    public interface Create extends Default {}
    public interface Update extends Default {}

    @NotBlank(message = "Username wajib diisi")
    @Size(min = 3, message = "Username minimal 3 karakter")
    private String username;

    @NotBlank(message = "Email wajib diisi")
    @Email(message = "Format email tidak valid")
    private String email;

    @NotBlank(message = "Password wajib diisi", groups = Create.class)
    @Size(min = 6, message = "Password minimal 6 karakter")
    private String password;

    @NotBlank(message = "Role wajib diisi")
    private String roleCode;

    private Boolean isActive;
}
/* > UserReq digunakan untuk request create dan update user oleh
  > SUPER_ADMIN. File ini memakai validation group agar password
  > wajib saat create, tetapi tidak wajib saat update.
 */