# ⚡ Premium Vue 3 + Vite Frontend Boilerplate (`bp-fe-vue`)

> Bagian dari **Universal Boilerplate Series**. Berdiri sendiri sebagai SPA (Single Page Application) super-cepat, modular, type-safe, dan *production-ready* dari hari pertama.

Boilerplate ini dirancang secara optimal untuk dashboard premium, internal tools, maupun SaaS, serta dapat dipasangkan dengan **backend engine mana pun** yang mematuhi spesifikasi [Standard API Contract (v1.0)](PRD-00-master.md).

---

## ✨ Fitur Utama (Out of the Box)

- 🚀 **Vue 3 (Composition API)** — Ditulis menggunakan sintaks modern `<script setup>` yang ringkas dan efisien.
- ⚡ **Vite 8 & TypeScript Strict** — Proses build secepat kilat (HMR < 50ms) dengan sistem tipe data super ketat (Zero TypeScript `any`).
- 🎨 **Tailwind CSS v4 & shadcn-vue** — Desain antarmuka mewah, modern, transisi mikro halus, responsif penuh, serta siap mendukung dark-mode.
- 🔄 **Auto Imports & Auto Components** — Menghilangkan kewajiban menulis impor manual (`ref`, `computed`, komponen UI) berkat integrasi `unplugin`.
- 🔐 **Double-Guard Auth & Auto-Refresh Interceptor** — Penjagaan rute menggunakan Navigation Guards reaktif serta Axios interceptor pintar yang menangani *silent token refresh* otomatis secara transparan.
- 📊 **TanStack Query (Vue Query) v5** — Sinkronisasi dan manajemen state data dari API server dengan caching pintar serta invalidasi otomatis.
- 📝 **Form Validation (VeeValidate + Zod)** — Pengikatan kolom form (`defineField`) reaktif dengan validasi skema real-time yang ketat.
- 🧪 **Vitest & Vue Test Utils** — Konfigurasi testing siap pakai dengan coverage unit test 100% lulus.

---

## 🗂️ Struktur Direktori

Boilerplate ini mengikuti tata letak modular yang bersih dan berstruktur tinggi:

```
src/
├── assets/
│   └── main.css              # Tailwind CSS v4 directives & Theme overrides
├── components/
│   ├── ui/                   # Reusable shadcn-vue premium components (Button, Input, Card, etc.)
│   ├── forms/                # Smart Form components (LoginForm.vue, RegisterForm.vue)
│   └── layouts/              # Shell Layouts & Navigations (AppSidebar.vue, AppNavbar.vue, PageHeader.vue)
├── composables/              # Reusable composition hooks (useAuth.ts, useApi.ts)
├── lib/
│   ├── api-client.ts         # Axios client instance with automatic refresh interceptors
│   ├── query-client.ts       # TanStack Query client custom configuration
│   └── utils.ts              # Global helper functions (cn, etc.)
├── router/
│   ├── index.ts              # Vue Router 4 initialization
│   ├── routes.ts             # Client-side routes map definitions
│   └── guards.ts             # Route navigation guards (auth check validations)
├── services/                 # API endpoint domain-specific callers (auth.service.ts, users.service.ts)
├── stores/                   # Pinia active global state stores (auth.store.ts)
├── types/
│   ├── api.types.ts          # API Success/Error standard response envelopes
│   ├── auth.types.ts         # User models and authentication payloads
│   └── common.types.ts       # Layout, theme, and common typings
├── views/                    # Pages called by router
│   ├── auth/                 # Guest Views (Login, Register, ForgotPassword)
│   ├── dashboard/            # Protected main view (Users directory table with pagination)
│   ├── profile/              # Protected Profile Settings view
│   └── errors/               # Custom error boundary views (404 NotFoundView)
├── App.vue                   # Core Root component (vue-sonner Notification boundary)
└── main.ts                   # Entry point (Plugins registrations)
```

---

## 🚀 Memulai (Quick Start)

### 1. Kloning & Instalasi
```bash
# Kloning repositori
git clone https://github.com/username/bp-fe-vue.git
cd bp-fe-vue

# Instalasi dependencies (otomatis menangani legacy peer dependencies)
npm install
```

### 2. Konfigurasi Environment Variables
Kopi berkas konfigurasi template `.env.example` menjadi `.env` di direktori utama:
```bash
cp .env.example .env
```
Isi konfigurasi backend API Anda:
```env
VITE_API_URL=http://localhost:5000
VITE_APP_NAME="Vue Boilerplate Premium"
```

### 3. Jalankan Mode Development
Jalankan dev server lokal berbasis Vite:
```bash
npm run dev
```
Buka peramban di alamat **[http://localhost:3000](http://localhost:3000)**.

---

## 🛠️ Perintah yang Tersedia (Available Scripts)

| Perintah | Deskripsi |
|---|---|
| `npm run dev` | Menjalankan Vite development server dengan HMR. |
| `npm run build` | Melakukan kompilasi tipe data (`vue-tsc`) dan mem-build asset produksi ke `dist/`. |
| `npm run preview` | Menjalankan preview lokal hasil kompilasi produksi di folder `dist/`. |
| `npm run test` | Menjalankan seluruh unit test sekali selesai menggunakan **Vitest**. |
| `npm run test:watch` | Menjalankan Vitest dalam mode interaktif (watch mode). |
| `npm run test:coverage` | Menghasilkan laporan coverage pengujian unit test. |

---

## ⚙️ Mekanisme Autentikasi Standard (Silent Refresh)

Boilerplate ini secara ketat mengimplementasikan standar keamanan token modern:
1. **Request Interceptor**: Secara otomatis menyisipkan tajuk `Authorization: Bearer <accessToken>` jika token tersedia di Pinia Store.
2. **Response Interceptor (401 Handler)**:
   - Apabila Server merespons `401 Unauthorized` (Token kedaluwarsa), Axios client akan membekukan request baru ke dalam antrean (`failedQueue`).
   - Otomatis memicu panggilan `POST /auth/refresh` (tanpa sepengetahuan pengguna) menggunakan kredensial *HttpOnly Cookie* (refreshToken).
   - Menyimpan `accessToken` baru ke Pinia Store, memproses kembali seluruh antrean request yang sempat tertunda, dan melanjutkan aktivitas tanpa gangguan.
   - Apabila *Session* kedaluwarsa sepenuhnya, state akan di-reset dan pengguna diarahkan kembali ke halaman `/login`.

---

## 📝 Skema Kontrak API

Rujukan spesifikasi standard global untuk pertukaran data API:
- **Dokumen API Contract**: [PRD-00-master.md](PRD-00-master.md)
- **Base Endpoint**: `http://localhost:5000/api/v1`
