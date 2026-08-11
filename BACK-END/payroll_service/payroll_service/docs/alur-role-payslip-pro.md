# Alur Role PaySlip Pro

Dokumen ini menjelaskan alur backend PaySlip Pro dari awal sampai akhir berdasarkan role. Frontend React cukup memanggil endpoint melalui `gateway_service` di `http://localhost:8000`.

PaySlip Pro hanya fokus pada payroll, PPh21, slip gaji, detail PPh21, laporan penggajian, rekap PPh21 bulanan, dan bukti potong 1721-A1. 

## Alur Umum Sistem
```text
React Frontend
    |
    v
gateway_service : port 8000
    |
    +-- /api/auth/**  -> auth_service    : port 8015
    |
    +-- /api/users/** -> auth_service    : port 8015
    |
    +-- payroll API   -> payroll_service : port 8025
```

Alur request:
1. User login melalui `POST /api/auth/login`.
2. `auth_service` mengecek username dan password.
3. Jika benar, `auth_service` membuat JWT berisi `userId`, `username`, `email`, dan `role`.
4. Frontend menyimpan token.
5. Semua request berikutnya membawa header `Authorization: Bearer TOKEN`.
6. `gateway_service` meneruskan request ke service tujuan.
7. `payroll_service` membaca JWT melalui `JwtFilter`.
8. Controller mengecek role dengan `@PreAuthorize`.
9. Service mengecek ownership untuk role `KARYAWAN`.
10. Response dikembalikan dalam format JSON standar.

Response berhasil:
```json
{
  "success": true,
  "message": "Data berhasil diproses",
  "data": {}
}
```

Response gagal:
```json
{
  "success": false,
  "message": "Pesan error yang jelas",
  "data": null
}
```

## Role SUPER_ADMIN
SUPER_ADMIN adalah role tertinggi. Role ini boleh mengakses semua fitur payroll dan manajemen user.
Alur dari awal sampai akhir:
1. Login:
   `POST /api/auth/login`
2. Validasi token atau ambil profil:
   `GET /api/auth/validate-token`
   `GET /api/auth/profile`
3. Kelola user:
   `GET /api/users`
   `POST /api/users`
   `PUT /api/users/{id}`
   `DELETE /api/users/{id}`

   Catatan: endpoint kelola user bukan `/api/auth/users`. Prefix `/api/auth` hanya untuk login, register, validasi token, dan profile.
4. Kelola data karyawan:
   `GET /karyawan`
   `GET /karyawan?keyword=ines`
   `POST /karyawan`
   `PUT /karyawan/{id}`
   `DELETE /karyawan/{id}`
5. Upload atau export Excel karyawan:
   `GET /karyawan/download-template`
   `POST /karyawan/upload-excel`
   `GET /karyawan/export-excel`
6. Kelola komponen gaji:
   `GET /komponen-gaji`
   `POST /komponen-gaji`
   `PUT /komponen-gaji/{id}`
   `DELETE /komponen-gaji/{id}`
7. Kelola periode gaji:
   `GET /periode-gaji`
   `POST /periode-gaji`
   `PUT /periode-gaji/{id}`
   `DELETE /periode-gaji/{id}`
8. Generate payroll:
   `POST /payroll/generate`
9. Lihat slip gaji:
   `GET /slip-gaji/{slipGajiId}`
   `GET /slip-gaji/search?keyword=ines&bulan=6&tahun=2026`
   `GET /slip-gaji/karyawan/{karyawanId}`
   `GET /slip-gaji/periode/{periodeId}`
10. Download slip gaji PDF:
    `GET /slip-gaji/{slipGajiId}/download-pdf`
11. Lihat detail PPh21 per slip:
    `GET /detail-pph21/slip/{slipGajiId}`
12. Lihat laporan final:
    `GET /laporan/penggajian/periode/{periodeId}`
    `GET /laporan/penggajian/periode/{periodeId}?keyword=ines`
    `GET /laporan/pph21/periode/{periodeId}`
    `GET /laporan/pph21/periode/{periodeId}?keyword=ines`
    `GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}`
    `GET /laporan/bukti-potong/search?keyword=ines&tahun=2026`
13. Export laporan:
    `GET /laporan/penggajian/periode/{periodeId}/export-pdf`
    `GET /laporan/penggajian/periode/{periodeId}/export-excel`
    `GET /laporan/pph21/periode/{periodeId}/export-pdf`
    `GET /laporan/pph21/periode/{periodeId}/export-excel`
    `GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}/download-pdf`
14. Kirim slip gaji via email:
    `POST /email/slip-gaji/{slipGajiId}`

## Role FINANCE
FINANCE fokus pada proses payroll. FINANCE tidak boleh mengelola user dan role.
Alur dari awal sampai akhir:
1. Login:
   `POST /api/auth/login`
2. Ambil profil:
   `GET /api/auth/profile`
3. Kelola karyawan:
   `GET /karyawan`
   `GET /karyawan?keyword=ines`
   `POST /karyawan`
   `PUT /karyawan/{id}`
   `DELETE /karyawan/{id}`
4. Upload, download template, dan export Excel karyawan:
   `GET /karyawan/download-template`
   `POST /karyawan/upload-excel`
   `GET /karyawan/export-excel`
5. Kelola komponen gaji:
   `GET /komponen-gaji`
   `POST /komponen-gaji`
   `PUT /komponen-gaji/{id}`
   `DELETE /komponen-gaji/{id}`
6. Kelola periode gaji:
   `GET /periode-gaji`
   `POST /periode-gaji`
   `PUT /periode-gaji/{id}`
   `DELETE /periode-gaji/{id}`
7. Generate payroll dengan metode pajak `GROSS`, `NET`, atau `GROSS_UP`:
   `POST /payroll/generate`
8. Cek hasil slip gaji:
   `GET /slip-gaji/periode/{periodeId}`
   `GET /slip-gaji/search?keyword=ines&bulan=6&tahun=2026`
   `GET /slip-gaji/{slipGajiId}`
9. Cek detail PPh21 per slip:
   `GET /detail-pph21/slip/{slipGajiId}`
10. Cek laporan penggajian dan rekap PPh21:
    `GET /laporan/penggajian/periode/{periodeId}`
    `GET /laporan/penggajian/periode/{periodeId}?keyword=ines`
    `GET /laporan/pph21/periode/{periodeId}`
    `GET /laporan/pph21/periode/{periodeId}?keyword=ines`
11. Buat atau lihat bukti potong 1721-A1:
    `GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}`
    `GET /laporan/bukti-potong/search?keyword=ines&tahun=2026`
12. Export PDF atau Excel:
    `GET /slip-gaji/{slipGajiId}/download-pdf`
    `GET /laporan/penggajian/periode/{periodeId}/export-pdf`
    `GET /laporan/penggajian/periode/{periodeId}/export-excel`
    `GET /laporan/pph21/periode/{periodeId}/export-pdf`
    `GET /laporan/pph21/periode/{periodeId}/export-excel`
    `GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}/download-pdf`
13. Kirim slip gaji via email:
    `POST /email/slip-gaji/{slipGajiId}`

FINANCE akan mendapat `403 Forbidden` jika mencoba mengakses endpoint manajemen user khusus SUPER_ADMIN.

## Role KARYAWAN
KARYAWAN hanya boleh melihat data miliknya sendiri. Validasi ini dilakukan dengan mencocokkan `userId` pada JWT dengan `idUser` di data karyawan. Jika tidak cocok, backend mengembalikan `403 Forbidden`.
Alur dari awal sampai akhir:
1. Login:
   `POST /api/auth/login`
2. Ambil profil:
   `GET /api/auth/profile`
3. Lihat slip gaji milik sendiri:
   `GET /slip-gaji/karyawan/{karyawanId}`
   `GET /slip-gaji/{slipGajiId}`
4. Download slip gaji PDF milik sendiri:
   `GET /slip-gaji/{slipGajiId}/download-pdf`
5. Lihat detail PPh21 dari slip milik sendiri:
   `GET /detail-pph21/slip/{slipGajiId}`
6. Lihat bukti potong 1721-A1 milik sendiri:
   `GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}`
7. Download bukti potong PDF milik sendiri:
   `GET /laporan/bukti-potong/{karyawanId}/tahun/{tahun}/download-pdf`

KARYAWAN tidak boleh:
- search semua data karyawan, slip gaji, laporan, rekap PPh21, atau bukti potong milik semua karyawan
- melihat data karyawan lain
- melihat slip gaji karyawan lain
- melihat laporan penggajian semua karyawan
- melihat rekap PPh21 seluruh karyawan
- generate payroll
- mengelola data karyawan
- mengelola komponen gaji
- mengelola periode gaji
- mengelola user atau role

## Alur Payroll Bulanan
Alur yang dijalankan SUPER_ADMIN atau FINANCE:
1. Pastikan user karyawan sudah ada di `auth_service`.
2. Buat data karyawan di `payroll_service` dan isi `userIdReq` sesuai user dari `auth_service`.
3. Isi PTKP, TER, dan tarif progresif di database.
4. Buat komponen gaji untuk karyawan.
5. Buat periode gaji.
6. Jalankan `POST /payroll/generate`.
7. Backend mengambil karyawan, periode, PTKP, tarif TER atau tarif progresif, dan komponen gaji.
8. Backend menghitung bruto, pengurang, PPh21, dan take home pay.
9. Backend menyimpan slip gaji.
10. Backend menyimpan detail PPh21.
11. Finance atau SUPER_ADMIN mengecek slip, detail PPh21, dan laporan.
12. Slip gaji dapat diunduh PDF atau dikirim melalui email.

Untuk Januari sampai November:
```text
PPh21 = bruto bulanan x tarif TER
```

Untuk Desember:
```text
PPh21 Desember = PPh21 terutang setahun - total PPh21 Januari sampai November
```

## Alur Metode Pajak

### GROSS
Pajak ditanggung karyawan.
```text
Take home pay = bruto - potongan - PPh21
PPh21 dipotong = PPh21
PPh21 ditanggung perusahaan = 0
```

### NET
Pajak ditanggung perusahaan.
```text
Take home pay = bruto - potongan
PPh21 dipotong = 0
PPh21 ditanggung perusahaan = PPh21
```

### GROSS_UP
Perusahaan memberi tunjangan pajak.
```text
Bruto baru = bruto awal + tunjangan pajak
PPh21 dihitung dari bruto baru
PPh21 dipotong = PPh21
PPh21 ditanggung perusahaan = 0
```

## Urutan Demo Backend
Urutan demo yang paling aman:
1. Jalankan `auth_service`, `payroll_service`, dan `gateway_service`.
2. Login sebagai SUPER_ADMIN melalui gateway.
3. Tunjukkan token dan profile.
4. Login sebagai FINANCE.
5. Download template karyawan.
6. Upload atau buat data karyawan.
7. Buat komponen gaji.
8. Buat periode gaji.
9. Generate payroll.
10. Tampilkan slip gaji.
11. Tampilkan search karyawan dengan `GET /karyawan?keyword=ines`.
12. Tampilkan search slip gaji dengan `GET /slip-gaji/search?keyword=ines&bulan=6&tahun=2026`.
13. Tampilkan detail PPh21 per slip.
14. Tampilkan laporan penggajian.
15. Tampilkan filter laporan penggajian dengan `keyword`.
16. Tampilkan rekap PPh21 bulanan.
17. Tampilkan filter rekap PPh21 dengan `keyword`.
18. Tampilkan bukti potong 1721-A1.
19. Tampilkan search bukti potong dengan `GET /laporan/bukti-potong/search?keyword=ines&tahun=2026`.
20. Download PDF atau Excel.
21. Kirim slip gaji via email.
22. Login sebagai KARYAWAN.
23. Tunjukkan bahwa KARYAWAN hanya bisa melihat slip, detail PPh21, dan bukti potong miliknya sendiri.
24. Coba akses laporan penggajian sebagai KARYAWAN untuk membuktikan response `403 Forbidden`.

## Titik Kode Penting
Role dan JWT payroll:
- `src/main/java/com/example/payroll_service/config/SecurityConfig.java`
- `src/main/java/com/example/payroll_service/utility/JwtFilter.java`
- `src/main/java/com/example/payroll_service/utility/JwtUtil.java`

Endpoint payroll:
- `src/main/java/com/example/payroll_service/controller/PayrollController.java`
- `src/main/java/com/example/payroll_service/controller/SlipGajiController.java`
- `src/main/java/com/example/payroll_service/controller/DetailPph21Controller.java`
- `src/main/java/com/example/payroll_service/controller/LaporanController.java`
- `src/main/java/com/example/payroll_service/controller/EmailController.java`

Logika bisnis:
- `src/main/java/com/example/payroll_service/service/Impl/PayrollServiceImpl.java`
- `src/main/java/com/example/payroll_service/service/Impl/SlipGajiServiceImpl.java`
- `src/main/java/com/example/payroll_service/service/Impl/DetailPph21ServiceImpl.java`
- `src/main/java/com/example/payroll_service/service/Impl/LaporanServiceImpl.java`

Response JSON:
- `src/main/java/com/example/payroll_service/payload/res/ApiRes.java`
- `src/main/java/com/example/payroll_service/controller/GlobalExceptionHandler.java`
