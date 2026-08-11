# PaySlip Pro

Aplikasi penggajian (payroll) fullstack: **3 microservice Spring Boot** (backend) + **React/Vite** (frontend).

## Struktur Project

```
.
├── BACK-END/
│   ├── auth_service/           # Spring Boot, port 8015 (auth & user)
│   ├── gateway_service/        # Spring Cloud Gateway, port 8000
│   └── payroll_service/        # Spring Boot, port 8025 (payroll & email)
└── FRONTEND/
    └── PaySlip Pro/            # React + Vite (Tailwind CSS)
```

## Kredensial (Environment Variable)

Untuk alasan keamanan (repo publik), nilai kredensial **tidak disimpan di dalam file konfigurasi**.
`application.properties` memakai environment variable. Wajib diset sebelum menjalankan backend:

| Variable | Keterangan |
|---|---|
| `DB_PASSWORD` | Password PostgreSQL user `postgres` (database `db_payslip_pro`) |
| `MAIL_USERNAME` | Alamat email Gmail pengirim slip gaji |
| `MAIL_APP_PASSWORD` | Gmail App Password (bukan password login biasa) |

Lihat `.env.example` untuk template-nya.

### Cara set di IDE

**IntelliJ IDEA (setiap service):**
1. Buka menu `Run ▸ Edit Configurations...`
2. Pilih konfigurasi run service (auth_service / payroll_service)
3. Tab `Environment variables` → isi contoh: `DB_PASSWORD=password_postgres_kamu;MAIL_USERNAME=email_gmail_kamu;MAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx`

**VS Code (Spring Boot via env di terminal):**
- PowerShell: `$env:DB_PASSWORD="password_postgres_kamu"; $env:MAIL_USERNAME="email_gmail_kamu"; $env:MAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"`
- Atau gunakan launch config dengan properti `"env"` di `.vscode/launch.json`.

## Menjalankan Project

### 1. Database
Buat database PostgreSQL bernama `db_payslip_pro`. Jalankan skrip SQL di
`BACK-END/payroll_service/payroll_service/db/` jika diperlukan.

### 2. Backend (3 service, urut bebas)
Jalankan dari direktori masing-masing service:

```
./mvnw spring-boot:run        # Linux/macOS
mvnw.cmd spring-boot:run      # Windows
```

Pastikan `DB_PASSWORD` sudah diset (lihat bagian atas).

### 3. Frontend

```
cd "FRONTEND/PaySlip Pro"
pnpm install
pnpm dev
```

Buka `http://localhost:5173`. Frontend memakai proxy Vite ke gateway (`http://localhost:8000`).

## Port

| Service | Port |
|---|---|
| Gateway | 8000 |
| Auth Service | 8015 |
| Payroll Service | 8025 |
| Frontend (Vite) | 5173 |
