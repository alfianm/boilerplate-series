# bp-fe-nextjs

> Bagian dari **Universal Boilerplate Series**.
> Frontend boilerplate berbasis **Next.js 15 (App Router)** yang bisa dipasangkan dengan backend manapun selama mengikuti API Contract di `PRD-00-master.md`.

Stack: Next.js 15 · TypeScript strict · Tailwind CSS v4 · shadcn/ui · Zustand · TanStack Query · Axios · React Hook Form + Zod · Sonner · Vitest.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy & isi env
cp .env.example .env
# Edit NEXT_PUBLIC_API_URL ke backend kamu

# 3. Jalankan dev server
npm run dev
# → http://localhost:3000
```

Pastikan backend (mis. `bp-be-express`) sudah jalan di `NEXT_PUBLIC_API_URL` dengan prefix `/api/v1` sesuai API Contract.

---

## Environment Variables

```bash
# .env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=My App
```

Hanya butuh dua variable. Ganti `NEXT_PUBLIC_API_URL` saja untuk pindah backend.

---

## Available Scripts

| Script | Deskripsi |
|---|---|
| `npm run dev` | Dev server dengan hot reload |
| `npm run build` | Production build |
| `npm run start` | Jalankan production build |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format |
| `npm run type-check` | `tsc --noEmit` |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:ui` | Vitest UI |

---

## Struktur Folder

```
bp-fe-nextjs/
├── app/
│   ├── (auth)/                # /login, /register, /forgot-password
│   ├── (protected)/           # /dashboard, /profile (auth-guarded)
│   ├── layout.tsx             # Root layout (providers, fonts)
│   ├── page.tsx               # Redirect ke /dashboard atau /login
│   ├── not-found.tsx
│   └── error.tsx
├── components/
│   ├── ui/                    # shadcn-style primitives
│   ├── forms/                 # login/register/forgot/profile forms
│   ├── layouts/               # sidebar, navbar, page-header, protected shell
│   └── providers/             # query-provider, auth-provider
├── hooks/
│   ├── use-auth.ts
│   └── use-api.ts
├── lib/
│   ├── api-client.ts          # Axios instance + interceptor refresh
│   ├── auth-token.ts          # In-memory access token holder
│   ├── env.ts
│   ├── query-client.ts
│   └── utils.ts
├── services/
│   ├── auth.service.ts
│   └── users.service.ts
├── store/
│   └── auth.store.ts          # Zustand
├── types/
│   ├── api.types.ts
│   ├── auth.types.ts
│   └── common.types.ts
├── tests/                     # Vitest unit tests
├── middleware.ts              # Auth-aware redirects
├── components.json            # shadcn/ui config
├── vitest.config.ts
└── ...
```

---

## Auth Flow

1. **Login** → `POST /auth/login` → backend return `accessToken` (15 menit, disimpan di memory via Zustand) + set `refreshToken` di HttpOnly cookie.
2. **Setiap request** → request interceptor inject `Authorization: Bearer <accessToken>`.
3. **401 Unauthorized** → response interceptor otomatis hit `POST /auth/refresh` (cookie ikut karena `withCredentials`), update token, retry sekali. Refresh diserialize agar tidak ada thundering-herd.
4. **Bootstrap on mount** → `AuthProvider` mencoba `refresh` + `getMe()` agar session lanjut walau hard-reload.
5. **Logout** → `POST /auth/logout`, lalu `reset()` store dan redirect ke `/login`.

> `accessToken` **tidak** disimpan di `localStorage` (XSS-resistant). `refreshToken` dikelola backend lewat HttpOnly cookie.

### Middleware (`middleware.ts`)

- Cek keberadaan cookie `refreshToken` (atau `accessToken` jika BE memilih cookie-based).
- `/dashboard`, `/profile` → redirect ke `/login?callbackUrl=...` jika belum ada session cookie.
- `/login`, `/register`, `/forgot-password` → redirect ke `/dashboard` jika sudah ada session cookie.

Validasi penuh tetap dilakukan client lewat `AuthProvider` setelah hydrate.

---

## Halaman Out-of-the-Box

| Path | Deskripsi |
|---|---|
| `/` | Redirect otomatis (`/dashboard` atau `/login`) |
| `/login` | Form login (email, password) + link ke register/forgot |
| `/register` | Form register (name, email, password, confirm) |
| `/forgot-password` | Form request reset password |
| `/dashboard` | Halaman utama setelah login (3 stat card) |
| `/profile` | Edit nama & email user (PATCH `/users/:id`) |

Semua form pakai React Hook Form + Zod, error ditampilkan inline + toast (Sonner).

---

## Type System

Semua response backend dipetakan ke `ApiResponse<T>`:

```ts
interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: { field: string; message: string }[];
}
```

`User`, `LoginPayload`, `RegisterPayload`, dst. ada di `types/auth.types.ts` dan match persis dengan API Contract.

---

## Testing

Vitest + Testing Library + jsdom. Test dasar yang sudah ada:

- `tests/utils.test.ts` — `cn()` helper
- `tests/auth-token.test.ts` — in-memory token holder + subscribers
- `tests/auth.store.test.ts` — Zustand auth store
- `tests/api-client.test.ts` — `extractErrorMessage` & `extractFieldErrors`

```bash
npm test
```

---

## Konvensi Penting

- **TypeScript strict** + `noUncheckedIndexedAccess`. Tidak ada `any` eksplisit.
- **API call** tidak boleh dipanggil langsung dari komponen. Selalu lewat `services/`.
- **State auth** hanya lewat `useAuth()` atau `useAuthStore`. Token tidak boleh masuk ke localStorage.
- **Server vs Client component**: `app/(protected)/layout.tsx` adalah server component yang men-`force-dynamic` route, lalu mendelegasi ke `<ProtectedShell>` client untuk redirect/loader logic. Pola yang sama dipakai untuk `(auth)`.

---

## Kompatibilitas Backend

Boilerplate ini kompatibel dengan semua backend yang mengikuti API Contract di `PRD-00-master.md`:

- `bp-be-express` — ✅ Tested
- `bp-be-nestjs` — 🔲 Planned
- `bp-be-fastify` — 🔲 Planned
- `bp-be-hono` — 🔲 Planned

Ganti backend cukup dengan mengubah `NEXT_PUBLIC_API_URL`.

---

## Lisensi

MIT.
