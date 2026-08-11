package com.example.payroll_service.payload.res;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApiRes<T> {
    private Boolean success;
    private String message;
    private T data;

    public static <T> ApiRes<T> success(String message, T data) {
        return new ApiRes<>(true, message, data);
    }

    public static <T> ApiRes<T> error(String message) {
        return new ApiRes<>(false, message, null);
    }

    public static <T> ApiRes<T> error(String message, T data) {
        return new ApiRes<>(false, message, data);
    }
}
/*> ApiRes adalah response generic yang menyimpan status sukses,
  > pesan, dan data. Class ini bisa dipakai untuk berbagai jenis
  > response karena menggunakan generic type T. */