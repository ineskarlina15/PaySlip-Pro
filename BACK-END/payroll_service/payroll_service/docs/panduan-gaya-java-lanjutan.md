# Panduan Gaya Java Lanjutan - PaySlip Pro

Dokumen ini merangkum bagian penting dari materi Java Lanjutan yang diterapkan di project PaySlip Pro.

## Pola Utama Project

Alur kode mengikuti pola dari materi:

```text
Controller -> Service -> ServiceImpl -> Repository -> Entity -> Database
```

Contoh pada payroll:

```text
PayrollController
-> PayrollService
-> PayrollServiceImpl
-> KaryawanRepository, KomponenGajiRepository, PeriodeGajiRepository, TarifTerRepository, TarifProgresifRepository, SlipGajiRepository, DetailPph21Repository
-> tbl_slip_gaji, tbl_detail_pph21
```

## Yang Sudah Cocok Dengan Materi

1. Menggunakan Spring Boot REST API.
2. Menggunakan `@RestController`, `@Service`, `@Repository`, `@Entity`.
3. Menggunakan `@Autowired`, sesuai gaya materi.
4. Menggunakan DTO request dan response:
   - package `payload.req`
   - package `payload.res`
5. Logic bisnis diletakkan di `ServiceImpl`, bukan di controller.
6. Repository hanya untuk akses database.
7. Controller memakai `ResponseEntity`.
8. Service memakai `try-catch`.
9. Testing dilakukan lewat Postman.
10. Database memakai PostgreSQL dan JPA.

## Fitur Penting Yang Diimplementasikan

### Payroll Generate

Endpoint:

```text
POST /payroll/generate
```

Fungsi:

- mengambil data karyawan
- mengambil data komponen gaji
- mengambil data periode
- menghitung gaji bruto
- menghitung pengurang pajak
- menghitung penghasilan neto
- menghitung PPh21
- menyimpan `SlipGaji`
- menyimpan `DetailPph21`

### PPh21 TER

Untuk bulan 1 sampai 11:

```text
PPh21 = penghasilan bruto bulanan x tarif TER
```

Data tersimpan dengan:

```text
jenis_perhitungan = TER
```

### PPh21 Progresif

Untuk bulan 12:

```text
penghasilan neto tahunan = penghasilan neto bulanan x 12
PKP = penghasilan neto tahunan - PTKP
PPh21 tahunan = PKP x tarif progresif Pasal 17
PPh21 Desember = PPh21 tahunan - total PPh21 Januari sampai November
```

Data tersimpan dengan:

```text
jenis_perhitungan = PROGRESIF
```

### Laporan Final Payroll

Endpoint:

```text
GET /laporan/penggajian/periode/{periodeId}
GET /laporan/pph21/periode/{periodeId}
GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}
```

Isi laporan:

- total gaji bruto
- total PPh21
- total BPJS perusahaan
- total gross up
- total pengeluaran perusahaan

## Bagian Materi Yang Tidak Wajib Diimplementasikan Semua

Untuk proyek besar PaySlip Pro, tidak semua materi harus dipakai.

Yang belum wajib:

- JWT login
- authorization permission detail
- upload/download Excel
- scheduler
- message broker
- API Gateway lengkap
- deployment production

Alasannya: fitur utama UAS kamu adalah payroll dan PPh21, jadi yang paling penting adalah alur bisnis payroll berjalan benar.

## Catatan Security

Materi lama memakai contoh hash MD5. Di project ini boleh memakai BCrypt karena lebih aman.

Project sudah menyiapkan bean:

```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

Saat nanti membuat fitur user/login, password bisa disimpan dengan:

```java
String hashedPassword = passwordEncoder.encode(password);
```

Lalu dicek dengan:

```java
passwordEncoder.matches(rawPassword, hashedPassword);
```

## Alur Yang Bisa Dijelaskan Saat Presentasi

1. Admin menyiapkan data master:
   - PTKP
   - Tarif TER
   - Tarif Progresif
   - Karyawan
   - Komponen Gaji
   - Periode Gaji

2. Admin generate payroll:

```text
POST /payroll/generate
```

3. Sistem menghitung PPh21:
   - bulan 1-11 memakai TER
   - bulan 12 memakai progresif

4. Sistem menyimpan hasil:
   - `tbl_slip_gaji`
   - `tbl_detail_pph21`

5. Admin melihat hasil:

```text
GET /slip-gaji/karyawan/{karyawanId}
GET /slip-gaji/periode/{periodeId}
GET /detail-pph21/slip/{slipGajiId}
```

6. Admin membuat laporan:

```text
GET /laporan/penggajian/periode/{periodeId}
GET /laporan/pph21/periode/{periodeId}
GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}
```

## Kesimpulan

PaySlip Pro sudah mengikuti gaya materi Java Lanjutan pada bagian yang penting:

- REST API
- microservice backend
- layered architecture
- Spring Boot + JPA + PostgreSQL
- DTO request/response
- service sebagai tempat logic bisnis
- Postman sebagai alat testing

Fitur lanjutan seperti JWT, gateway, scheduler, dan upload Excel bisa dijelaskan sebagai pengembangan berikutnya, bukan fitur wajib untuk core payroll.
