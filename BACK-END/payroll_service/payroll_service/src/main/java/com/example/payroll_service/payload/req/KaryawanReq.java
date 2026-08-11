package com.example.payroll_service.payload.req;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KaryawanReq {
    @NotNull(message = "User wajib diisi")
    @Positive(message = "User tidak valid")
    private Integer userIdReq;

    @Positive(message = "PTKP tidak valid")
    private Integer ptkpIdReq;

    private String kodePtkpReq;

    @NotBlank(message = "NIP wajib diisi")
    private String nipReq;

    @NotBlank(message = "Nama wajib diisi")
    private String namaReq;

    @NotBlank(message = "Email wajib diisi")
    @Email(message = "Format email tidak valid")
    private String emailReq;

    private String npwpReq;

    private Boolean punyaNpwpReq;

    @NotBlank(message = "Jabatan wajib diisi")
    private String jabatanReq;

    @NotNull(message = "Tanggal masuk wajib diisi")
    private LocalDate tanggalMasukReq;

    @NotBlank(message = "Status karyawan wajib diisi")
    private String statusKaryawanReq;

    private Boolean isActiveReq;
}
