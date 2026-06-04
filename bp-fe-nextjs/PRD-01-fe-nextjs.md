# PRD — `bp-fe-nextjs`
## Next.js Frontend Boilerplate

**Versi:** 1.0.0
**Tanggal:** 29 Mei 2026
**Status:** Active
**Bagian dari:** Universal Boilerplate Series
**Dokumen Induk:** PRD-00-master.md

---

## 1. Gambaran Umum

`bp-fe-nextjs` adalah frontend boilerplate berbasis **Next.js 15 App Router** yang dirancang untuk bisa dipasangkan dengan **backend manapun** selama mengikuti API Contract Standard (`bp-contract`).

Repository ini berdiri sendiri — tidak tahu dan tidak peduli backend apa yang dipakai. Semua komunikasi ke backend dilakukan lewat satu `api-client` yang hanya butuh `NEXT_PUBLIC_API_URL` di `.env`.

---

## 2. Tech Stack

| Kategori | Teknologi | Versi |
|---|---|---|
| Framework | Next.js (App Router) | 15.x |
| Language | TypeScript | 5.x (strict mode) |
| Styling | Tailwind CSS v4 | 4.x |
| UI Components | shadcn/ui | latest |
| Form | React Hook Form + Zod | latest |
| State Management | Zustand | 5.x |
| HTTP Client | Axios | latest |
| Data Fetching | TanStack Query v5 | 5.x |
| Icons | Lucide React | latest |
| Notifications | Sonner (toast) | latest |
| Linting | ESLint + eslint-config-next | latest |
| Formatting | Prettier | latest |
| Testing | Vitest + Testing Library | latest |

---

## 3. Struktur Folder

```
bp-fe-nextjs/
├── app/
│   ├── (auth)/                     # Route group: halaman tanpa sidebar
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   └── layout.tsx              # Layout minimal (centered card)
│   │
│   ├── (protected)/                # Route group: halaman butuh auth
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── profile/
│   │   │   └── page.tsx
│   │   └── layout.tsx              # Layout dengan sidebar & navbar
│   │
│   ├── layout.tsx                  # Root layout (providers, fonts)
│   ├── page.tsx                    # Landing page (redirect ke /dashboard atau /login)
│   ├── not-found.tsx
│   └── error.tsx
│
├── components/
│   ├── ui/                         # shadcn/ui components (auto-generated)
│   ├── forms/
│   │   ├── login-form.tsx
│   │   └── register-form.tsx
│   └── layouts/
│       ├── sidebar.tsx
│       ├── navbar.tsx
│       └── page-header.tsx
│
├── hooks/
│   ├── use-auth.ts                 # Hook untuk akses auth state & actions
│   └── use-api.ts                  # Hook wrapper untuk TanStack Query
│
├── lib/
│   ├── api-client.ts               # Axios instance + interceptors
│   ├── query-client.ts             # TanStack Query client config
│   └── utils.ts                    # cn() helper, formatter, dll
│
├── services/                       # API call functions (per domain)
│   ├── auth.service.ts             # register, login, logout, refresh, me
│   └── users.service.ts            # getUsers, getUserById, updateUser, dll
│
├── store/
│   └── auth.store.ts               # Zustand store untuk auth state
│
├── types/
│   ├── api.types.ts                # ApiResponse<T>, PaginatedResponse<T>
│   ├── auth.types.ts               # User, LoginPayload, RegisterPayload
│   └── common.types.ts
│
├── middleware.ts                   # Next.js middleware (auth guard)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.example
├── .eslintrc.json
├── .prettierrc
├── vitest.config.ts
└── package.json
```

---

## 4. Fitur Detail

### 4.1 Routing & Auth Guard

Semua halaman dalam `(protected)/` dilindungi oleh **Next.js Middleware** (`middleware.ts`). Jika user belum login, akan otomatis diredirect ke `/login`.

```
middleware.ts logic:
  - Request ke /dashboard, /profile, dll
  - Cek ada accessToken di cookie (token sementara untuk SSR check)
  - Tidak ada → redirect ke /login?callbackUrl=/dashboard
  - Ada → lanjutkan request
```

**Route Groups:**

| Group | Path | Deskripsi |
|---|---|---|
| `(auth)` | `/login`, `/register`, `/forgot-password` | Public, redirect ke dashboard jika sudah login |
| `(protected)` | `/dashboard`, `/profile`, dll | Private, redirect ke login jika belum auth |

---

### 4.2 API Client (`lib/api-client.ts`)

Satu Axios instance untuk semua request ke backend. Sudah include:

```
Axios Instance
├── baseURL        → NEXT_PUBLIC_API_URL + /api/v1
├── withCredentials: true   → agar cookie (refreshToken) ikut terkirim
│
├── Request Interceptor
│   └── Inject Authorization: Bearer {accessToken} dari Zustand store
│
└── Response Interceptor
    ├── Success → return response langsung
    └── Error 401 →
        ├── Hit POST /api/v1/auth/refresh (dengan cookie)
        ├── Update accessToken di store
        └── Retry request yang gagal (maksimal 1x)
```

---

### 4.3 Auth Store (`store/auth.store.ts`)

```typescript
interface AuthState {
  // State
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean

  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  setAccessToken: (token: string) => void
  setUser: (user: User) => void
  reset: () => void
}
```

> **Catatan:** `accessToken` disimpan di **memory (Zustand)** saja, bukan localStorage (XSS protection). `refreshToken` disimpan di **HttpOnly Cookie** yang dikelola backend.

---

### 4.4 Services Layer (`services/`)

Semua pemanggilan API dipisahkan ke layer `services/`, bukan dipanggil langsung di komponen. Ini membuat kode lebih mudah di-test dan di-maintain.

```typescript
// services/auth.service.ts
export const authService = {
  login: (payload: LoginPayload) =>
    apiClient.post<ApiResponse<{ accessToken: string; user: User }>>('/auth/login', payload),

  register: (payload: RegisterPayload) =>
    apiClient.post<ApiResponse<{ user: User }>>('/auth/register', payload),

  logout: () =>
    apiClient.post<ApiResponse<null>>('/auth/logout'),

  getMe: () =>
    apiClient.get<ApiResponse<User>>('/auth/me'),

  refresh: () =>
    apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh'),
}
```

---

### 4.5 Type System (`types/`)

```typescript
// types/api.types.ts
interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: PaginationMeta
}

interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface ApiError {
  success: false
  message: string
  errors?: FieldError[]
}

interface FieldError {
  field: string
  message: string
}
```

---

### 4.6 Form Handling

Semua form menggunakan **React Hook Form** dengan schema validasi **Zod**, sehingga validasi di frontend konsisten dengan backend.

```typescript
// Contoh login form schema
const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
})
```

---

### 4.7 Halaman yang Tersedia (Out of the Box)

| Halaman | Path | Deskripsi |
|---|---|---|
| Landing | `/` | Redirect otomatis (ke dashboard / login) |
| Login | `/login` | Form login dengan email & password |
| Register | `/register` | Form register dengan validasi |
| Forgot Password | `/forgot-password` | Input email untuk reset password |
| Dashboard | `/dashboard` | Halaman utama setelah login |
| Profile | `/profile` | Edit profil user (nama, email) |
| Not Found | — | Custom 404 page |

---

## 5. Environment Variables

```bash
# .env.example

# URL backend (wajib diisi)
NEXT_PUBLIC_API_URL=http://localhost:5000

# App name (untuk title, dll)
NEXT_PUBLIC_APP_NAME=My App
```

> Hanya butuh 2 env variable untuk menghubungkan ke backend manapun.

---

## 6. Getting Started

```bash
# 1. Clone
git clone https://github.com/username/bp-fe-nextjs.git
cd bp-fe-nextjs

# 2. Install dependencies
npm install

# 3. Copy & isi environment variable
cp .env.example .env
# Edit .env: set NEXT_PUBLIC_API_URL ke URL backend kamu

# 4. Jalankan dev server
npm run dev

# Buka http://localhost:3000
```

---

## 7. Available Scripts

| Script | Deskripsi |
|---|---|
| `npm run dev` | Development server dengan hot reload |
| `npm run build` | Build production |
| `npm run start` | Jalankan production build |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format semua file |
| `npm run type-check` | TypeScript check tanpa compile |
| `npm run test` | Jalankan unit tests |
| `npm run test:ui` | Vitest UI (browser-based test viewer) |

---

## 8. Acceptance Criteria

### Functional
- [ ] Login, register, logout berjalan tanpa error
- [ ] Halaman protected redirect ke `/login` jika belum auth
- [ ] Access token otomatis di-refresh saat expired (user tidak tahu)
- [ ] Form validation muncul dengan pesan yang benar
- [ ] Toast notification muncul untuk success & error

### Non-Functional
- [ ] TypeScript strict mode, zero errors
- [ ] Tidak ada `any` type yang eksplisit
- [ ] Lighthouse score > 90 (Performance, Accessibility)
- [ ] `npm run build` berhasil tanpa warning

### DX (Developer Experience)
- [ ] Cukup ubah `NEXT_PUBLIC_API_URL` untuk connect ke backend berbeda
- [ ] Folder structure jelas dan konsisten
- [ ] Semua komponen dan fungsi ada type yang benar

---

## 9. Koneksi ke Backend

Boilerplate ini kompatibel dengan semua backend yang mengikuti API Contract (`bp-contract`):

| Backend Boilerplate | Status |
|---|---|
| `bp-be-express` | ✅ Tested |
| `bp-be-nestjs` | 🔲 Planned |
| `bp-be-fastify` | 🔲 Planned |

---

*Dokumen ini mengacu pada PRD-00-master.md untuk API Contract dan standar global.*
