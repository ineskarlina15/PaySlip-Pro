package com.example.payroll_service.payload.res;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PeriodeGajiRes {
    private Integer periodeIdRes;
    private Integer bulanRes;
    private Integer tahunRes;
    private String statusRes;
}
