package com.example.payroll_service.payload.req;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PeriodeGajiReq {
    private Integer periodeIdReq;

    @NotNull(message = "Bulan wajib diisi")
    @Min(value = 1, message = "Bulan minimal 1")
    @Max(value = 12, message = "Bulan maksimal 12")
    private Integer bulanReq;

    @NotNull(message = "Tahun wajib diisi")
    @Min(value = 2000, message = "Tahun tidak valid")
    private Integer tahunReq;

    @NotBlank(message = "Status wajib diisi")
    private String statusReq;
}
