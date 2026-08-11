# Panduan Testing Demo PaySlip Pro

Dokumen ini dipakai untuk demo `auth_service`, `payroll_service`, dan `gateway_service`.

## 1. Jalankan Service

Jalankan auth_service:

```bash
cd "C:\Users\INES KARLINA\OneDrive\Documents\PELATIHAN JAVA\UAS JAVA LANJUTAN_INES\PaySlip Pro\auth_service\auth_service"
mvn spring-boot:run
```

Jalankan payroll_service di terminal lain:

```bash
cd "C:\Users\INES KARLINA\OneDrive\Documents\PELATIHAN JAVA\UAS JAVA LANJUTAN_INES\PaySlip Pro\payroll_service\payroll_service"
mvn spring-boot:run
```

Jalankan gateway_service di terminal lain:

```bash
cd "C:\Users\INES KARLINA\OneDrive\Documents\PELATIHAN JAVA\UAS JAVA LANJUTAN_INES\PaySlip Pro\gateway_service (1)\gateway_service"
mvn spring-boot:run
```

Port:

- auth_service: `http://localhost:8015`
- payroll_service: `http://localhost:8025`
- gateway_service: `http://localhost:8000`

Untuk demo UAS, utamakan akses lewat `gateway_service`.

## 2. Login dan Ambil JWT

Login sebagai admin atau Finance:

```http
POST http://localhost:8000/api/auth/login
Content-Type: application/json
```

Body admin:

```json
{
  "username": "admin",
  "password": "admin123"
}
```

Body Finance:

```json
{
  "username": "finance",
  "password": "finance123"
}
```

Catatan role KARYAWAN:

User default `karyawan` tidak dibuat otomatis. Untuk demo KARYAWAN, buat user karyawan sesuai data karyawan payroll melalui `POST /api/auth/register` atau melalui kelola user SUPER_ADMIN di `POST /api/users`, lalu hubungkan dengan data karyawan payroll melalui `userIdReq` atau email yang sama.

Ambil token dari response login. Untuk request ke payroll_service lewat gateway, tambahkan header:

```http
Authorization: Bearer TOKEN_DARI_LOGIN
```

## 3. Role Authorization

Role yang tersedia:

- `SUPER_ADMIN`: boleh akses semua endpoint payroll.
- `FINANCE`: boleh generate payroll, kelola master data, export laporan, dan kirim email slip.
- `KARYAWAN`: hanya akses baca slip dan detail PPh21.

Contoh pengujian:

- Login `finance`, lalu akses `POST http://localhost:8000/payroll/generate`: harus berhasil jika data valid.
- Login memakai akun role `KARYAWAN` yang sudah dibuat sesuai data payroll, lalu akses `POST http://localhost:8000/payroll/generate`: harus `403 Access Denied`.
- Tanpa token, akses payroll lewat gateway: harus `401 Unauthorized`.

## 4. Test API Gateway

### Routing ke auth_service

```http
POST http://localhost:8000/api/auth/login
Content-Type: application/json
```

### Routing ke payroll_service

```http
GET http://localhost:8000/karyawan/getKaryawan
Authorization: Bearer TOKEN_FINANCE
```

### Path rewriting / StripPrefix

Endpoint berikut:

```http
GET http://localhost:8000/api/payroll/karyawan/getKaryawan
Authorization: Bearer TOKEN_FINANCE
```

Diteruskan oleh gateway menjadi:

```http
GET http://localhost:8025/karyawan/getKaryawan
```

### Rate limiting

Hit endpoint yang sama lebih dari 5 kali dalam 30 detik:

```http
GET http://localhost:8000/karyawan/getKaryawan
Authorization: Bearer TOKEN_FINANCE
```

Response yang diharapkan:

```json
{
  "error": "Terlalu banyak request. Silakan coba lagi nanti."
}
```

## 5. Generate Payroll

```http
POST http://localhost:8000/payroll/generate
Authorization: Bearer TOKEN_FINANCE
Content-Type: application/json
```

Body:

```json
{
  "periodeIdReq": 1,
  "karyawanIdReq": 1
}
```

Catatan:

- Bulan 1 sampai 11 memakai `TER`.
- Bulan 12 memakai `PROGRESIF`.
- Jika slip karyawan pada periode sama sudah ada, response error:
  `Slip gaji karyawan pada periode ini sudah tersedia`.
- Untuk generate Desember, slip Januari sampai November karyawan tersebut harus sudah tersedia.

## 6. Cek Slip Gaji dan Detail PPh21

Cek slip berdasarkan karyawan:

```http
GET http://localhost:8000/slip-gaji/karyawan/1
Authorization: Bearer TOKEN_FINANCE
```

Cek slip berdasarkan periode:

```http
GET http://localhost:8000/slip-gaji/periode/1
Authorization: Bearer TOKEN_FINANCE
```

Cek detail PPh21 berdasarkan slip:

```http
GET http://localhost:8000/detail-pph21/slip/1
Authorization: Bearer TOKEN_FINANCE
```

Pastikan data masuk ke:

- `tbl_slip_gaji`
- `tbl_detail_pph21`

Kolom penting di `tbl_detail_pph21`:

- `jenis_perhitungan`: `TER` atau `PROGRESIF`
- `kategori_ter`
- `tarif`
- `penghasilan_bruto`
- `penghasilan_neto`
- `ptkp`
- `pkp`
- `pph21`

## 7. Laporan Penggajian

```http
GET http://localhost:8000/laporan/penggajian/periode/1
Authorization: Bearer TOKEN_FINANCE
```

Cek laporan:

```http
GET http://localhost:8000/laporan/penggajian/periode/1/export-pdf
Authorization: Bearer TOKEN_FINANCE
```

## 8. Rekap PPh21 Bulanan dan Bukti Potong

```http
GET http://localhost:8000/laporan/pph21/periode/1
GET http://localhost:8000/laporan/pph21/periode/1/export-excel
GET http://localhost:8000/laporan/bukti-potong/1/tahun/2026
GET http://localhost:8000/laporan/bukti-potong/1/tahun/2026/download-pdf
Authorization: Bearer TOKEN_FINANCE
```

Di Postman:

1. Klik `Send and Download`.
2. Simpan file dengan nama `laporan-payroll-periode-1.xlsx`.
3. Buka file Excel.

Isi Excel berasal dari slip gaji pada periode tersebut.

## 9. Excel Data Karyawan

Fitur ini sesuai materi upload, download template, dan export Excel dengan Apache POI.

### Download template upload karyawan

```http
GET http://localhost:8000/karyawan/download-template
Authorization: Bearer TOKEN_FINANCE
```

Di Postman, klik `Send and Download`, lalu simpan sebagai:

```text
template-upload-karyawan.xlsx
```

Kolom yang tersedia:

```text
user_id
ptkp_id
nip
nama
email
npwp
jabatan
tanggal_masuk
status_karyawan
is_active
```

Catatan:

- `tanggal_masuk` memakai format `yyyy-MM-dd`, contoh `2026-06-01`.
- `is_active` bisa diisi `true`, `false`, `ya`, `1`, atau `aktif`.
- `ptkp_id` harus sudah ada di tabel `tbl_ptkp`.
- `nip` dan `email` tidak boleh sama dengan data yang sudah ada.

### Upload Excel karyawan

```http
POST http://localhost:8000/karyawan/upload-excel
Authorization: Bearer TOKEN_FINANCE
Content-Type: multipart/form-data
```

Body Postman:

```text
form-data
key  : file
type : File
value: file .xlsx
```

Jika berhasil, response:

```text
Upload Excel berhasil. Total data tersimpan: 1
```

### Export data karyawan

```http
GET http://localhost:8000/karyawan/export-excel
Authorization: Bearer TOKEN_FINANCE
```

Di Postman, klik `Send and Download`, lalu simpan sebagai:

```text
data-karyawan.xlsx
```

## 10. Email Slip Gaji

Endpoint:

```http
POST http://localhost:8000/email/slip-gaji/1
Authorization: Bearer TOKEN_FINANCE
```

Endpoint lama berikut masih bisa dipakai untuk kompatibilitas:

```http
POST http://localhost:8000/slip-gaji/email/1
Authorization: Bearer TOKEN_FINANCE
```

Sebelum benar-benar mengirim email, isi konfigurasi SMTP di:

```text
src/main/resources/application.properties
```

Contoh:

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=email@gmail.com
spring.mail.password=app_password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

Jika SMTP belum diisi, response akan gagal dengan pesan:

```text
Konfigurasi email SMTP belum tersedia
```

Status pengiriman tetap dicatat ke `tbl_log_email` sebagai `GAGAL`.

## 11. Build JAR

Build auth_service:

```bash
cd "C:\Users\INES KARLINA\OneDrive\Documents\PELATIHAN JAVA\UAS JAVA LANJUTAN_INES\PaySlip Pro\auth_service\auth_service"
mvn clean package
java -jar target\auth_service-0.0.1-SNAPSHOT.jar
```

Build payroll_service:

```bash
cd "C:\Users\INES KARLINA\OneDrive\Documents\PELATIHAN JAVA\UAS JAVA LANJUTAN_INES\PaySlip Pro\payroll_service\payroll_service"
mvn clean package
java -jar target\payroll_service-0.0.1-SNAPSHOT.jar
```

Build gateway_service:

```bash
cd "C:\Users\INES KARLINA\OneDrive\Documents\PELATIHAN JAVA\UAS JAVA LANJUTAN_INES\PaySlip Pro\gateway_service (1)\gateway_service"
mvn clean package
java -jar target\gateway_service-0.0.1-SNAPSHOT.jar
```

Untuk demo, jalankan `auth_service` terlebih dahulu, lalu `payroll_service`, lalu `gateway_service`.
