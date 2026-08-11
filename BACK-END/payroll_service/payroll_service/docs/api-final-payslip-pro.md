# API Final PaySlip Pro

Backend PaySlip Pro memakai 3 service:

- `gateway_service`: `http://localhost:8000`
- `auth_service`: `http://localhost:8015`
- `payroll_service`: `http://localhost:8025`

Frontend React disarankan mengakses API lewat gateway `http://localhost:8000`.

## Format Response JSON

Success:

```json
{
  "success": true,
  "message": "Data berhasil diproses",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Pesan error",
  "data": null
}
```

Endpoint download PDF/Excel mengembalikan file binary, bukan JSON.

## Auth

| Method | Endpoint | Role |
| --- | --- | --- |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/register` | Public sesuai aturan auth |
| GET | `/api/auth/profile` | Login |
| GET | `/api/auth/validate-token` | Login |
| GET | `/api/users` | SUPER_ADMIN |
| GET | `/api/users/{id}` | SUPER_ADMIN |
| POST | `/api/users` | SUPER_ADMIN |
| PUT | `/api/users/{id}` | SUPER_ADMIN |
| DELETE | `/api/users/{id}` | SUPER_ADMIN |

JWT login membawa claim:

```text
userId, username, email, role
```

## Karyawan

| Method | Endpoint | Role |
| --- | --- | --- |
| GET | `/karyawan` | SUPER_ADMIN, FINANCE |
| GET | `/karyawan?keyword=ines` | SUPER_ADMIN, FINANCE |
| GET | `/karyawan/{id}` | SUPER_ADMIN, FINANCE |
| POST | `/karyawan` | SUPER_ADMIN, FINANCE |
| PUT | `/karyawan/{id}` | SUPER_ADMIN, FINANCE |
| DELETE | `/karyawan/{id}` | SUPER_ADMIN, FINANCE |
| GET | `/karyawan/download-template` | SUPER_ADMIN, FINANCE |
| POST | `/karyawan/upload-excel` | SUPER_ADMIN, FINANCE |
| GET | `/karyawan/export-excel` | SUPER_ADMIN, FINANCE |

Endpoint lama seperti `/karyawan/getKaryawan` tetap tersedia untuk kompatibilitas demo lama.

Search karyawan dapat mencari berdasarkan nama, NIP, email, NPWP, atau jabatan. Role `KARYAWAN` tidak diberi akses search semua karyawan karena hanya boleh melihat data miliknya sendiri.

## Search dan Filter

Fitur search/filter disediakan untuk membantu `SUPER_ADMIN` dan `FINANCE` mencari data lebih cepat. Role `KARYAWAN` tidak diberi akses search global karena hanya boleh melihat data miliknya sendiri.

### Search Karyawan

Endpoint:

```text
GET /karyawan?keyword=ines
```

Dapat mencari berdasarkan:

- nama
- NIP
- email
- NPWP
- jabatan

Contoh:

```text
GET /karyawan?keyword=EMP001
GET /karyawan?keyword=programmer
GET /karyawan?keyword=neysi
```

### Search dan Filter Slip Gaji

Endpoint:

```text
GET /slip-gaji/search
```

Parameter optional:

- `keyword`
- `karyawanId`
- `bulan`
- `tahun`
- `statusKirimEmail`

Contoh:

```text
GET /slip-gaji/search?keyword=ines
GET /slip-gaji/search?karyawanId=2
GET /slip-gaji/search?bulan=6&tahun=2026
GET /slip-gaji/search?statusKirimEmail=false
GET /slip-gaji/search?keyword=GROSS&bulan=6&tahun=2026
```

Dapat mencari/filter berdasarkan:

- nama karyawan
- NIP
- jabatan
- metode PPh21
- skema PPh21
- kategori TER
- bulan
- tahun
- status kirim email

### Filter Laporan Penggajian

Endpoint:

```text
GET /laporan/penggajian/periode/{periodeId}?keyword=ines
```

Contoh:

```text
GET /laporan/penggajian/periode/3?keyword=ines
GET /laporan/penggajian/periode/3?keyword=EMP001
GET /laporan/penggajian/periode/3?keyword=GROSS
```

Keyword dapat mencocokkan:

- nama karyawan
- NIP
- jabatan
- status PTKP
- metode pajak
- kategori TER
- skema PPh21

### Filter Rekap PPh21 Bulanan

Endpoint:

```text
GET /laporan/pph21/periode/{periodeId}?keyword=ines
```

Contoh:

```text
GET /laporan/pph21/periode/3?keyword=ines
GET /laporan/pph21/periode/3?keyword=TK/0
GET /laporan/pph21/periode/3?keyword=TER
```

Keyword dapat mencocokkan data karyawan dan dasar pajak pada detail rekap PPh21.

### Search Bukti Potong 1721-A1

Endpoint:

```text
GET /laporan/bukti-potong/search?keyword=ines&tahun=2026
```

Parameter:

- `keyword` optional
- `tahun` wajib

Contoh:

```text
GET /laporan/bukti-potong/search?keyword=ines&tahun=2026
GET /laporan/bukti-potong/search?keyword=EMP001&tahun=2026
GET /laporan/bukti-potong/search?tahun=2026
```

Endpoint ini mencari karyawan terlebih dahulu, lalu membuat data bukti potong untuk karyawan yang memiliki slip gaji pada tahun tersebut.

## Komponen Gaji

| Method | Endpoint | Role |
| --- | --- | --- |
| GET | `/komponen-gaji` | SUPER_ADMIN, FINANCE |
| GET | `/komponen-gaji/{id}` | SUPER_ADMIN, FINANCE |
| POST | `/komponen-gaji` | SUPER_ADMIN, FINANCE |
| PUT | `/komponen-gaji/{id}` | SUPER_ADMIN, FINANCE |
| DELETE | `/komponen-gaji/{id}` | SUPER_ADMIN, FINANCE |

## Periode Gaji

| Method | Endpoint | Role |
| --- | --- | --- |
| GET | `/periode-gaji` | SUPER_ADMIN, FINANCE |
| GET | `/periode-gaji/{id}` | SUPER_ADMIN, FINANCE |
| POST | `/periode-gaji` | SUPER_ADMIN, FINANCE |
| PUT | `/periode-gaji/{id}` | SUPER_ADMIN, FINANCE |
| DELETE | `/periode-gaji/{id}` | SUPER_ADMIN, FINANCE |

## Payroll

| Method | Endpoint | Role |
| --- | --- | --- |
| POST | `/payroll/generate` | SUPER_ADMIN, FINANCE |

Perhitungan:

- Januari-November memakai TER.
- Desember memakai perhitungan tahunan progresif.
- Metode pajak: `GROSS`, `NET`, `GROSS_UP`.

## Slip Gaji

| Method | Endpoint | Role |
| --- | --- | --- |
| GET | `/slip-gaji/{slipGajiId}` | SUPER_ADMIN, FINANCE, KARYAWAN miliknya sendiri |
| GET | `/slip-gaji/search?keyword=ines&bulan=6&tahun=2026` | SUPER_ADMIN, FINANCE |
| GET | `/slip-gaji/{slipGajiId}/download-pdf` | SUPER_ADMIN, FINANCE, KARYAWAN miliknya sendiri |
| GET | `/slip-gaji/karyawan/{karyawanId}` | SUPER_ADMIN, FINANCE, KARYAWAN miliknya sendiri |
| GET | `/slip-gaji/periode/{periodeId}` | SUPER_ADMIN, FINANCE |
| POST | `/slip-gaji` | SUPER_ADMIN, FINANCE |
| PUT | `/slip-gaji/{slipGajiId}` | SUPER_ADMIN, FINANCE |
| DELETE | `/slip-gaji/{slipGajiId}` | SUPER_ADMIN, FINANCE |

## Detail PPh21 Per Slip

| Method | Endpoint | Role |
| --- | --- | --- |
| GET | `/detail-pph21/slip/{slipGajiId}` | SUPER_ADMIN, FINANCE, KARYAWAN miliknya sendiri |

Fitur ini adalah supporting report untuk menjelaskan perhitungan PPh21 per slip, bukan laporan utama.

## Laporan Final

| Method | Endpoint | Role |
| --- | --- | --- |
| GET | `/laporan/penggajian/periode/{periodeId}` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/penggajian/periode/{periodeId}?keyword=ines` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/penggajian/periode/{periodeId}/export-pdf` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/penggajian/periode/{periodeId}/export-excel` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/pph21/periode/{periodeId}` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/pph21/periode/{periodeId}?keyword=ines` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/pph21/periode/{periodeId}/export-pdf` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/pph21/periode/{periodeId}/export-excel` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/bukti-potong/{karyawanId}/tahun/{tahun}` | SUPER_ADMIN, FINANCE, KARYAWAN miliknya sendiri |
| GET | `/laporan/bukti-potong/search?keyword=ines&tahun=2026` | SUPER_ADMIN, FINANCE |
| GET | `/laporan/bukti-potong/{karyawanId}/tahun/{tahun}/download-pdf` | SUPER_ADMIN, FINANCE, KARYAWAN miliknya sendiri |

## Bukan Scope PaySlip Pro

PaySlip Pro tidak memiliki:

- laporan arus kas
- cash flow
- laba rugi
- neraca
- buku besar
- jurnal umum
- laporan akuntansi perusahaan lainnya


1. Error yang Terjadi
  Pesan error:  
  No row with the given identifier exists for entity [com.example.payroll_service.entity.Karyawan with id '2']
  Akar Masalah:  
  Di database, ada data slip gaji (tbl_slip_gaji) yang menyimpan karyawan_id = 2, tetapi data karyawan (tbl_karyawan) dengan id = 2 sudah dihapus (pernah ada tapi di-delete). Relasi antara SlipGaji dan Karyawan tidak menggunakan foreign key constraint di database (menggunakan ConstraintMode.NO_CONSTRAINT), sehingga data orphan seperti ini bisa terjadi.

  Kenapa jadinya error 500?  
  Saat user membuka laporan penggajian periode tertentu (misal: id 16 bulan Juli), sistem mengambil data slip gaji periode itu. Karena relasi @ManyToOne dari SlipGaji ke Karyawan bersifat EAGER (default), Hibernate otomatis ikut mengambil data karyawan. Ketika Hibernate menemukan karyawan_id = 2 yang mengacu ke karyawan yang sudah tidak ada, ia tidak bisa membuat object Karyawan → throw exception → error 500.
  
  Dampak:  
  - Laporan penggajian periode Juli (id 16), Agustus (id 17), dan Juni (id 18) tidak bisa ditampilkan
  - Backend return error 500, frontend terima alert "No row with the given identifier exists..."

2. Perbaikan yang Dilakukan (Code Fix)
A. Entity SlipGaji.java
  Sebelum:
  @ManyToOne
  @JoinColumn(name = "karyawan_id", nullable = false, 
              foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
  private Karyawan karyawan;

  Sesudah:
  @ManyToOne
  @NotFound(action = NotFoundAction.IGNORE)
  @JoinColumn(name = "karyawan_id", nullable = false, 
              foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
  private Karyawan karyawan;
  Penjelasan:  
  @NotFound(action = NotFoundAction.IGNORE) memberitahu Hibernate: "Jika referensi karyawan tidak ditemukan di database, jangan lempar error — cukup set nilainya jadi null."
  Ini adalah anotasi spesifik Hibernate (bukan standar JPA) yang berguna untuk menangani data orphan tanpa harus mengubah struktur database.

B. Service LaporanServiceImpl.java
  Di method getSlipByPeriode(), setelah data slip gaji diambil dari database, kita filter untuk membuang record yang Karyawan-nya null (tidak valid):
  listSlipGaji = listSlipGaji.stream()
          .filter(slip -> slip.getKaryawan() != null)
          .toList();

  Di method isSlipMatchKeyword(), kita tambah guard clause agar aman saat filter keyword:
  private boolean isSlipMatchKeyword(SlipGaji slipGaji, String keyword) {
      if (slipGaji.getKaryawan() == null) return false;
      // ... sisanya tetap
  }

Alur setelah perbaikan:
1. Ambil data slip gaji dari database
2. Hibernate temukan karyawan_id = 2 → karena pakai @NotFound(IGNORE), set karyawan = null
3. Filter: buang record yang karyawan == null (prosesnya diam-diam, tanpa error)
4. Laporan tetap tampil dengan data karyawan yang valid saja
3. Mengapa Pendekatan Ini Dipilih
  Opsi	Kelebihan
  ✅ @NotFound + filter (yang dipilih)	Minimal perubahan, aman, tidak sentuh database
  ❌ Hapus data orphan di DB	Membersihkan database
  ❌ Tambah foreign key CASCADE	Mencegah kejadian serupa
  ❌ Ubah fetch ke LAZY	Mencegah eager loading
4. Jawaban untuk Pertanyaan Penguji (Potential Q&A)
  Q: "Kenapa data karyawan bisa hilang?"  
  A: Sistem tidak menggunakan foreign key constraint (menggunakan ConstraintMode.NO_CONSTRAINT), jadi saat admin menghapus data karyawan, slip gaji yang terkait tidak  ikut terhapus. Ini adalah desain yang sengaja dibuat fleksibel, tapi perlu penanganan khusus di kode.
  Q: "Kenapa tidak pakai foreign key saja?"  
  A: Proyek ini menggunakan ConstraintMode.NO_CONSTRAINT untuk menghindari masalah saat backup-restore database dan memberikan fleksibilitas lebih dalam manajemen data. Sebagai gantinya, kita handle integrity di level aplikasi (service layer).
  Q: "Apa solusi jangka panjangnya?"  
  A: Saat menghapus karyawan, sebaiknya data slip gaji terkait juga dihapus atau dinonaktifkan. Bisa ditambahkan logika di service deleteKaryawan(): sebelum hapus, hapus dulu semua SlipGaji yang mengacu ke karyawan tersebut. Dengan begitu, data orphan tidak akan tercipta lagi.