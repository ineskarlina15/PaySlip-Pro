# Alur Microservice PaySlip Pro

Project PaySlip Pro memakai 3 service:

```text
gateway_service : port 8000
auth_service    : port 8015
payroll_service : port 8025
```

## Tanggung Jawab Service

### auth_service

Fungsi:

- register user
- login user
- hash password dengan BCrypt
- generate JWT token
- menyimpan data user dan role

Endpoint utama:

```text
POST /api/auth/login
POST /api/auth/register
```

### payroll_service

Fungsi:

- data karyawan
- komponen gaji
- periode gaji
- generate payroll
- hitung PPh21 TER dan progresif
- slip gaji
- detail PPh21
- laporan penggajian
- rekap PPh21 bulanan
- bukti potong 1721-A1

Semua endpoint di `payroll_service` sekarang wajib membawa JWT token dari `auth_service`.

### gateway_service

Fungsi:

- menjadi pintu masuk utama request
- routing request ke `auth_service` dan `payroll_service`
- contoh path rewriting dengan `StripPrefix`
- rate limiting sederhana, maksimal 5 request per 30 detik per IP

Contoh routing:

```text
/api/auth/**      -> auth_service
/api/users/**     -> auth_service
/karyawan/**      -> payroll_service
/payroll/**       -> payroll_service
/slip-gaji/**     -> payroll_service
/email/**         -> payroll_service
/api/payroll/**   -> payroll_service, dengan prefix /api/payroll dihapus
```

## Alur Request

```text
1. User mengirim request ke gateway_service
2. gateway_service meneruskan request login ke auth_service
3. auth_service mengecek username dan password
4. auth_service membuat JWT token
5. User memakai token tersebut untuk akses payroll_service lewat gateway_service
6. gateway_service meneruskan request ke payroll_service
7. payroll_service memvalidasi token
8. Jika token valid, request diproses
9. Jika token tidak ada atau salah, payroll_service mengembalikan 401 Unauthorized
```

## Testing di Postman

### 1. Login ke auth_service

Method:

```text
POST
```

URL:

```text
http://localhost:8000/api/auth/login
```

Body:

```json
{
  "username": "admin",
  "password": "admin123"
}
```

Response akan berisi token.

### 2. Copy Token

Ambil nilai token dari response login.

### 3. Akses payroll_service

Contoh generate payroll:

```text
POST http://localhost:8000/payroll/generate
```

Header:

```text
Authorization: Bearer TOKEN_DARI_LOGIN
Content-Type: application/json
```

Body:

```json
{
  "karyawanIdReq": 1,
  "periodeIdReq": 14
}
```

## Contoh Endpoint Payroll Setelah Login

```text
GET  http://localhost:8000/slip-gaji/karyawan/1
GET  http://localhost:8000/slip-gaji/periode/14
GET  http://localhost:8000/detail-pph21/slip/13
GET  http://localhost:8000/laporan/penggajian/periode/14
GET  http://localhost:8000/laporan/pph21/periode/14
GET  http://localhost:8000/laporan/bukti-potong/1/tahun/2026
GET  http://localhost:8000/karyawan/download-template
POST http://localhost:8000/karyawan/upload-excel
GET  http://localhost:8000/karyawan/export-excel
```

Semua request di atas wajib memakai header:

```text
Authorization: Bearer TOKEN_DARI_LOGIN
```

## Penjelasan Singkat Untuk Presentasi

`gateway_service` bertugas sebagai pintu masuk utama request.

`auth_service` bertugas sebagai pusat login dan pembuat token.

`payroll_service` tidak menyimpan password dan tidak melakukan login. Payroll hanya mengecek apakah token dari `auth_service` valid.

Dengan begitu, tanggung jawab service menjadi terpisah:

```text
gateway_service -> routing, path rewriting, rate limiting
auth_service    -> authentication
payroll_service -> business process payroll
```

Ini sesuai konsep microservice, yaitu memecah aplikasi besar menjadi service kecil berdasarkan fungsi.
