package com.example.auth_gateway_service.payload.req;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterReq {
    @NotBlank(message = "Username wajib diisi")
    @Size(min = 3, message = "Username minimal 3 karakter")
    private String username;

    @NotBlank(message = "Email wajib diisi")
    @Email(message = "Format email tidak valid")
    private String email;

    @NotBlank(message = "Password wajib diisi")
    @Size(min = 8, message = "Password minimal 8 karakter")
    @Pattern(
            regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).+$",
            message = "Password wajib mengandung huruf besar, huruf kecil, dan angka"
    )
    private String password;

    private String roleCode;
}

/* > RegisterReq digunakan untuk menerima data register. File ini
  > memiliki validasi username, email, dan password. Password dibuat
  > lebih ketat karena harus minimal 8 karakter serta mengandung
  > huruf besar, huruf kecil, dan angka. Role tidak wajib dikirim
  > karena register publik default-nya adalah KARYAWAN.
 */