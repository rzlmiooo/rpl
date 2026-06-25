<div align="center">

# 🏪 Lawu Digital Magetan — Sistem Kasir

**Sistem Kasir (POS) Berbasis Web Modern**
untuk usaha digital, toko pulsa, rental, dan UMKM.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://mysql.com)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Fitur](#-fitur)
- [Tech Stack](#-tech-stack)
- [Struktur Proyek](#-struktur-proyek)
- [Prasyarat](#-prasyarat)
- [Instalasi & Setup](#-instalasi--setup)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [Akun Default](#-akun-default)
- [Perintah CLI](#-perintah-cli)
- [API Endpoints](#-api-endpoints)
- [Role & Hak Akses](#-role--hak-akses)
- [Environment Variables](#-environment-variables)
- [Database Schema](#-database-schema)
- [Kontribusi](#-kontribusi)
- [Lisensi](#-lisensi)

---

## 🎯 Tentang Proyek

**Lawu Digital Magetan** adalah Sistem Kasir (Point of Sale) berbasis web yang dibangun untuk membantu UMKM dan usaha digital dalam mengelola transaksi penjualan, stok barang, dan laporan keuangan secara efisien. Sistem ini menggantikan pencatatan manual menjadi digital dengan antarmuka yang modern dan responsif.

### Mengapa Proyek Ini?

- 🚀 **Fullstack dalam 1 proyek** — Tidak perlu backend terpisah
- 🎨 **UI Premium** — Dark/light mode, glassmorphism, micro-animations
- 🔒 **Aman** — JWT + HttpOnly cookies, RBAC, input validation
- ⚡ **Cepat** — Connection pooling, React Server Components
- 📱 **Responsif** — Berfungsi di desktop, tablet, dan mobile

---

## ✨ Fitur

### 🔐 Autentikasi & Hak Akses
- Login dengan JWT (HttpOnly Cookie)
- Role-based access control (Admin & Kasir)
- Middleware route protection
- Session management

### 🛒 Kasir (POS)
- Pencarian produk cepat (nama/SKU)
- Keranjang belanja interaktif (klik-untuk-tambah)
- Kalkulasi total & kembalian otomatis
- Validasi stok real-time
- ACID database transaction
- Cetak struk

### 📦 Manajemen Barang (Admin)
- CRUD produk lengkap
- Pencarian & filter
- Status stok otomatis (Tersedia / Menipis / Habis)
- Modal form untuk tambah/edit

### 📈 Laporan Keuangan (Admin)
- Filter: Harian / Mingguan / Bulanan
- Filter rentang tanggal
- Ringkasan total pendapatan & rata-rata per transaksi
- Print/export laporan

### 📊 Dashboard
- Statistik total produk, pendapatan hari ini, transaksi hari ini
- Notifikasi stok menipis (≤ 10 unit)
- Tabel transaksi terbaru

### ⚙️ Pengaturan (Floating Config)
- 🎨 Tema: Terang / Gelap / Sistem
- 🔍 Skala tampilan: 75% – 150%
- 👤 Info akun & logout cepat
- Animasi buka/tutup yang smooth
- Preferensi tersimpan di localStorage

---

## 🛠 Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **Bahasa** | [TypeScript 5](https://typescriptlang.org) |
| **Database** | [MySQL 8](https://mysql.com) |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team) |
| **Auth** | [jose](https://github.com/panva/jose) (JWT) + [bcryptjs](https://github.com/dcodeIO/bcrypt.js) |
| **Validasi** | [Zod](https://zod.dev) |
| **Styling** | Vanilla CSS (Custom Design System) |
| **Package Manager** | npm / bun |

---

## 📁 Struktur Proyek

```
src/
├── middleware.ts                          # Route protection + RBAC
├── components/
│   └── FloatingConfig.tsx                 # Floating settings button
├── app/
│   ├── layout.tsx                         # Root layout (metadata, fonts)
│   ├── page.tsx                           # Redirect → /dashboard
│   ├── globals.css                        # Design system (dark + light)
│   ├── login/
│   │   └── page.tsx                       # Halaman login
│   ├── dashboard/
│   │   ├── layout.tsx                     # Sidebar + navigation
│   │   ├── page.tsx                       # Dashboard overview
│   │   ├── cashier/
│   │   │   └── page.tsx                   # 🛒 POS Kasir
│   │   └── admin/
│   │       ├── products/
│   │       │   └── page.tsx               # 📦 CRUD Data Barang
│   │       └── reports/
│   │           └── page.tsx               # 📈 Laporan Keuangan
│   └── api/
│       ├── auth/
│       │   ├── login/route.ts             # POST  /api/auth/login
│       │   ├── logout/route.ts            # POST  /api/auth/logout
│       │   └── me/route.ts                # GET   /api/auth/me
│       ├── products/
│       │   ├── route.ts                   # GET, POST  /api/products
│       │   └── [id]/route.ts              # GET, PUT, DELETE  /api/products/:id
│       ├── transactions/
│       │   ├── route.ts                   # GET, POST  /api/transactions
│       │   └── [id]/route.ts              # GET  /api/transactions/:id
│       └── reports/
│           └── route.ts                   # GET  /api/reports
├── db/
│   ├── schema.ts                          # Drizzle table definitions
│   ├── index.ts                           # MySQL connection pool
│   └── seed.ts                            # Seed data (users + products)
└── lib/
    ├── auth.ts                            # JWT sign/verify/getSession
    └── validations.ts                     # Zod schemas
```

---

## 📌 Prasyarat

Pastikan tools berikut sudah terinstall di sistem Anda:

| Tool | Versi Minimum | Cara Cek |
|------|--------------|----------|
| **Node.js** | 18.18+ | `node -v` |
| **npm** atau **bun** | npm 9+ / bun 1+ | `npm -v` atau `bun -v` |
| **MySQL** | 8.0+ | `mysql --version` |

> 💡 **Tips:** Untuk MySQL, Anda bisa menggunakan [XAMPP](https://www.apachefriends.org), [Laragon](https://laragon.org), [MAMP](https://www.mamp.info), atau [Docker](https://www.docker.com).

---

## 🚀 Instalasi & Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-username/lawu-digital-kasir.git
cd lawu-digital-kasir
```

### 2. Install Dependencies

```bash
npm install
# atau
bun install
```

### 3. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`, lalu sesuaikan isinya:

```bash
cp .env.example .env
```

Edit `.env` sesuai konfigurasi MySQL lokal Anda:

```env
# Format: mysql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="mysql://root:@localhost:3306/sistem_kasir"

# Ganti dengan secret key Anda sendiri
JWT_SECRET="your-super-secret-key-change-this"
```

### 4. Buat Database MySQL

Buka terminal MySQL atau phpMyAdmin, lalu jalankan:

```sql
CREATE DATABASE sistem_kasir;
```

### 5. Push Schema ke Database

```bash
npm run db:push
```

Perintah ini akan otomatis membuat semua tabel (`users`, `products`, `transactions`, `transaction_items`) di database.

### 6. Seed Data Awal

```bash
npm run db:seed
```

Ini akan membuat:
- 👤 Akun Admin & Kasir
- 📦 10 produk contoh

---

## ▶️ Menjalankan Aplikasi

### Development

```bash
npm run dev
# atau
bun dev
```

Buka **[http://localhost:3000](http://localhost:3000)** di browser.

### Production

```bash
npm run build
npm start
```

---

## 🔑 Akun Default

Setelah menjalankan `npm run db:seed`, Anda bisa login dengan akun berikut:

| Role | Username | Password | Akses |
|------|----------|----------|-------|
| **Admin** | `admin` | `admin123` | Dashboard, Kasir, Data Barang, Laporan |
| **Kasir** | `kasir1` | `kasir123` | Dashboard, Kasir |

> ⚠️ **Penting:** Ganti password default sebelum deploy ke production!

---

## 📝 Perintah CLI

| Perintah | Deskripsi |
|----------|-----------|
| `npm run dev` | Jalankan development server |
| `npm run build` | Build untuk production |
| `npm start` | Jalankan production server |
| `npm run lint` | Cek kualitas kode dengan ESLint |
| `npm run db:push` | Push schema Drizzle ke database |
| `npm run db:generate` | Generate migration files |
| `npm run db:studio` | Buka Drizzle Studio (GUI database) |
| `npm run db:seed` | Isi database dengan data awal |

---

## 🔌 API Endpoints

### Auth

| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| `POST` | `/api/auth/login` | Login user | Public |
| `POST` | `/api/auth/logout` | Logout user | Auth |
| `GET` | `/api/auth/me` | Cek session aktif | Auth |

### Products

| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| `GET` | `/api/products` | Daftar semua produk | Auth |
| `GET` | `/api/products?search=pulsa` | Cari produk | Auth |
| `POST` | `/api/products` | Tambah produk baru | Admin |
| `GET` | `/api/products/:id` | Detail produk | Auth |
| `PUT` | `/api/products/:id` | Update produk | Admin |
| `DELETE` | `/api/products/:id` | Hapus produk | Admin |

### Transactions

| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| `GET` | `/api/transactions` | Daftar transaksi | Auth |
| `GET` | `/api/transactions?from=2026-01-01&to=2026-01-31` | Filter tanggal | Auth |
| `POST` | `/api/transactions` | Buat transaksi baru | Auth |
| `GET` | `/api/transactions/:id` | Detail + items | Auth |

### Reports

| Method | Endpoint | Deskripsi | Akses |
|--------|----------|-----------|-------|
| `GET` | `/api/reports?period=daily` | Laporan harian | Admin |
| `GET` | `/api/reports?period=weekly&from=...&to=...` | Laporan mingguan | Admin |
| `GET` | `/api/reports?period=monthly` | Laporan bulanan | Admin |

---

## 👥 Role & Hak Akses

```
┌──────────────────────────────────────────────┐
│                    ADMIN                      │
│  ✅ Dashboard        ✅ Kasir (POS)          │
│  ✅ CRUD Barang      ✅ Laporan Keuangan     │
│  ✅ Manajemen Stok   ✅ Semua API            │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│                    KASIR                      │
│  ✅ Dashboard        ✅ Kasir (POS)          │
│  ✅ Cetak Struk      ❌ Data Barang          │
│  ❌ Laporan          ❌ CRUD Barang          │
└──────────────────────────────────────────────┘
```

---

## 🔐 Environment Variables

| Variable | Deskripsi | Contoh |
|----------|-----------|--------|
| `DATABASE_URL` | Connection string MySQL | `mysql://root:password@localhost:3306/sistem_kasir` |
| `JWT_SECRET` | Secret key untuk signing JWT token | `my-super-secret-key-min-32-chars` |

> 📄 Lihat [`.env.example`](.env.example) untuk template lengkap.

### Menggunakan Database Online

Untuk beralih ke database online (seperti PlanetScale, TiDB, atau Aiven), cukup ganti `DATABASE_URL`:

```env
DATABASE_URL="mysql://user:password@host.cloud-provider.com:3306/database_name"
```

---

## 🗄 Database Schema

```
┌─────────────┐    ┌──────────────────┐    ┌──────────────┐
│    users     │    │   transactions   │    │   products   │
├─────────────┤    ├──────────────────┤    ├──────────────┤
│ id (PK)     │◄──┐│ id (PK)          │    │ id (PK)      │
│ name        │   ││ cashier_id (FK)──┘    │ sku (UQ)     │
│ username(UQ)│   │├──────────────────┤    │ name         │
│ password    │   ││ total_amount     │    │ price        │
│ role        │   ││ created_at       │    │ stock        │
│ created_at  │   │└──────────────────┘    │ created_at   │
└─────────────┘   │          │              └──────────────┘
                  │          │                      │
                  │  ┌───────▼────────────┐         │
                  │  │ transaction_items   │         │
                  │  ├────────────────────┤         │
                  │  │ id (PK)            │         │
                  │  │ transaction_id(FK)─┘         │
                  │  │ product_id (FK)──────────────┘
                  │  │ qty                │
                  │  │ price_at_transaction│
                  │  │ subtotal           │
                  │  └────────────────────┘
```

---

## 🤝 Kontribusi

Kontribusi sangat diterima! Berikut cara berkontribusi:

### 1. Fork & Clone

```bash
git clone https://github.com/your-username/lawu-digital-kasir.git
cd lawu-digital-kasir
```

### 2. Buat Branch Baru

```bash
git checkout -b fitur/nama-fitur
```

### 3. Commit Perubahan

```bash
git add .
git commit -m "feat: tambah fitur XYZ"
```

Gunakan [Conventional Commits](https://www.conventionalcommits.org):
- `feat:` — Fitur baru
- `fix:` — Perbaikan bug
- `docs:` — Perubahan dokumentasi
- `style:` — Perubahan styling (CSS)
- `refactor:` — Refactoring kode

### 4. Push & Buat Pull Request

```bash
git push origin fitur/nama-fitur
```

Lalu buka Pull Request di GitHub.

### Panduan Kontribusi

- ✅ Gunakan TypeScript strict mode
- ✅ Validasi input dengan Zod
- ✅ Gunakan `async/await` (bukan callback)
- ✅ Tulis kode yang clean dan modular
- ✅ Pertahankan komentar dan docstring yang ada
- ❌ Jangan gunakan Express.js atau backend terpisah
- ❌ Jangan gunakan PostgreSQL (proyek ini fokus MySQL)

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).

```
MIT License

Copyright (c) 2026 Lawu Digital Magetan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...
```

---

<div align="center">

Dibuat dengan ❤️ untuk UMKM Indonesia

**[⬆ Kembali ke Atas](#-lawu-digital-magetan--sistem-kasir)**

</div>
