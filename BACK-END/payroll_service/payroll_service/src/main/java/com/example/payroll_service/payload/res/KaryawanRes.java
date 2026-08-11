package com.example.payroll_service.payload.res;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KaryawanRes {
    private Integer karyawanIdRes;
    private Integer userIdRes;
    private Integer ptkpIdRes;

    private String kodePtkpRes;
    private String kategoriPtkpRes;

    private String nipRes;
    private String namaRes;
    private String emailRes;
    private String npwpRes;
    private Boolean punyaNpwpRes;
    private String jabatanRes;

    private LocalDate tanggalMasukRes;

    private String statusKaryawanRes;
    private Boolean isActiveRes;
}
