package com.example.payroll_service.payload.req;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PayrollReq {
    @NotNull(message = "Karyawan wajib diisi")
    @Positive(message = "Karyawan tidak valid")
    private Integer karyawanIdReq;

    @NotNull(message = "Periode wajib diisi")
    @Positive(message = "Periode tidak valid")
    private Integer periodeIdReq;
}
