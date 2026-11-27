# AKSARA — Academic Repository (Telkom University)

Monorepo proyek **AKSARA**, platform berbagi resource akademik (tugas, laporan, referensi) dan wawasan/pengalaman mahasiswa.

## Struktur Folder

```text
AKSARA-TELU/
├── backend/    # Express.js API + Supabase (PostgreSQL & Storage)
└── frontend/   # React 18 + Vite 5
```

## Menjalankan Secara Lokal

Pastikan **Node.js 18+** sudah terpasang.

### 1. Backend (`backend/`)

```bash
cd backend
npm install
cp .env.example .env
```

Isi file `backend/.env` dengan kredensial project **Supabase** Anda:

```env
PORT=3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_SECRET_KEY=your_supabase_service_role_key
```

Lalu jalankan server:

```bash
npm run dev
```

Backend berjalan di `http://localhost:3000` (dokumentasi Swagger di `/api-docs`).

> **Catatan Database:** Pastikan tabel dan bucket Storage `uploads` sudah tersedia di project Supabase. Jalankan `backend/migration.sql` di Supabase SQL Editor bila diperlukan untuk menambahkan kolom/indeks terbaru.

### 2. Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`. Secara default `.env.development` sudah mengarahkan `VITE_API_URL=/api` yang di-proxy Vite ke `http://localhost:3000`.

- Jika ingin langsung terhubung ke backend yang sudah di-deploy (tanpa menjalankan backend lokal), buat `frontend/.env.local` dan isi `VITE_API_URL=https://<url-backend-deploy>`.
- Jika `VITE_API_URL` dikosongkan, frontend berjalan dalam **mode demo** (data dummy).

## Panduan Deploy

Agar seluruh pengguna mengakses **backend dan database Supabase yang sama**:

1. **Deploy Backend (`backend/`)** ke platform Node.js seperti **Render**, **Railway**, atau **Fly.io**:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start` (`node server.js`)
   - **Environment Variables:** tambahkan `SUPABASE_URL`, `SUPABASE_KEY`, dan `SUPABASE_SECRET_KEY` di dashboard hosting (jangan lewat Git).
2. **Deploy Frontend (`frontend/`)** ke **Vercel** atau **Netlify**:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variable:** tambahkan `VITE_API_URL=https://<url-backend-kamu>` (URL dari langkah 1).
