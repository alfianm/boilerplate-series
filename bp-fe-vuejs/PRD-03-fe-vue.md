# PRD — `bp-fe-vue`
## Vue 3 + Vite Frontend Boilerplate

**Versi:** 1.0.0
**Tanggal:** 29 Mei 2026
**Status:** Active
**Bagian dari:** Universal Boilerplate Series
**Dokumen Induk:** PRD-00-master.md

---

## 1. Gambaran Umum

`bp-fe-vue` adalah frontend boilerplate berbasis **Vue 3 + Vite** yang mengikuti API Contract Standard yang sama dengan `bp-fe-nextjs`. Repository ini berdiri sendiri sebagai SPA (Single Page Application) dan bisa dipasangkan dengan **backend manapun** selama mengikuti API Contract (`bp-contract`).

### Perbedaan Utama vs `bp-fe-nextjs`

| Aspek | `bp-fe-nextjs` | `bp-fe-vue` |
|---|---|---|
| Rendering | SSR / SSG / CSR | CSR (SPA) |
| Router | Next.js App Router (file-based) | Vue Router 4 (manual) |
| State | Zustand | Pinia |
| Form | React Hook Form | VeeValidate |
| Auth Guard | Next.js Middleware | Navigation Guards |
| Build Tool | Turbopack (Next.js) | Vite |
| Cocok untuk | App dengan SEO ketat / SSR | Dashboard, internal tools, SPA |

---

## 2. Tech Stack

| Kategori | Teknologi | Versi |
|---|---|---|
| Framework | Vue | 3.x (Composition API) |
| Build Tool | Vite | 6.x |
| Language | TypeScript | 5.x (strict mode) |
| Router | Vue Router | 4.x |
| State Management | Pinia | 3.x |
| Styling | Tailwind CSS | 4.x |
| UI Components | shadcn-vue | latest |
| Form + Validation | VeeValidate + Zod | latest |
| HTTP Client | Axios | latest |
| Data Fetching | TanStack Query (Vue) | 5.x |
| Icons | Lucide Vue Next | latest |
| Notifications | Vue Sonner | latest |
| Auto Import | unplugin-auto-import + unplugin-vue-components | latest |
| Linting | ESLint + eslint-plugin-vue | latest |
| Formatting | Prettier + prettier-plugin-vue | latest |
| Testing | Vitest + Vue Test Utils | latest |

---

## 3. Struktur Folder

```
bp-fe-vue/
├── src/
│   ├── assets/
│   │   └── main.css              # Tailwind directives
│   │
│   ├── components/
│   │   ├── ui/                   # shadcn-vue components
│   │   ├── forms/
│   │   │   ├── LoginForm.vue
│   │   │   └── RegisterForm.vue
│   │   └── layouts/
│   │       ├── AppSidebar.vue
│   │       ├── AppNavbar.vue
│   │       └── PageHeader.vue
│   │
│   ├── composables/              # Vue Composables (setara hooks di React)
│   │   ├── useAuth.ts            # Auth state & actions (wrapper Pinia store)
│   │   └── useApi.ts             # TanStack Query wrapper
│   │
│   ├── lib/
│   │   ├── api-client.ts         # Axios instance + interceptors
│   │   ├── query-client.ts       # TanStack Query client config
│   │   └── utils.ts              # cn(), formatter, helpers
│   │
│   ├── router/
│   │   ├── index.ts              # Vue Router setup
│   │   ├── routes.ts             # Definisi semua routes
│   │   └── guards.ts             # Navigation guards (auth check)
│   │
│   ├── services/                 # API call functions (per domain)
│   │   ├── auth.service.ts
│   │   └── users.service.ts
│   │
│   ├── stores/                   # Pinia stores
│   │   └── auth.store.ts
│   │
│   ├── types/
│   │   ├── api.types.ts          # ApiResponse<T>, PaginatedResponse<T>
│   │   ├── auth.types.ts         # User, LoginPayload, RegisterPayload
│   │   └── common.types.ts
│   │
│   ├── views/                    # Halaman (dipanggil oleh router)
│   │   ├── auth/
│   │   │   ├── LoginView.vue
│   │   │   ├── RegisterView.vue
│   │   │   └── ForgotPasswordView.vue
│   │   ├── dashboard/
│   │   │   └── DashboardView.vue
│   │   ├── profile/
│   │   │   └── ProfileView.vue
│   │   └── errors/
│   │       └── NotFoundView.vue
│   │
│   ├── App.vue                   # Root component
│   └── main.ts                   # Entry point (plugin setup)
│
├── tests/
│   ├── setup.ts
│   ├── components/
│   │   └── LoginForm.test.ts
│   └── composables/
│       └── useAuth.test.ts
│
├── public/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.vitest.json
├── .env.example
├── .eslintrc.json
├── .prettierrc
└── package.json
```

---

## 4. Fitur Detail

### 4.1 Routing & Struktur Routes (`router/routes.ts`)

Vue Router diatur secara **manual** (tidak file-based seperti Next.js). Semua route didefinisikan di satu tempat:

```typescript
// router/routes.ts
const routes: RouteRecordRaw[] = [
  // Public routes (auth layout)
  {
    path: '/login',
    component: AuthLayout,
    meta: { requiresGuest: true },  // Redirect ke /dashboard jika sudah login
    children: [
      { path: '', name: 'login', component: LoginView },
    ]
  },
  {
    path: '/register',
    component: AuthLayout,
    meta: { requiresGuest: true },
    children: [
      { path: '', name: 'register', component: RegisterView },
    ]
  },

  // Protected routes (app layout dengan sidebar)
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },   // Redirect ke /login jika belum login
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard', component: DashboardView },
      { path: 'profile', name: 'profile', component: ProfileView },
    ]
  },

  // Catch-all 404
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
]
```

### 4.2 Navigation Guards (`router/guards.ts`)

Auth check dilakukan di **navigation guard** sebelum setiap route transition:

```
beforeEach hook:
  ├── Route membutuhkan auth (meta.requiresAuth)?
  │   ├── User belum login → redirect ke /login?redirect={currentPath}
  │   └── User sudah login → lanjutkan navigasi
  │
  └── Route hanya untuk guest (meta.requiresGuest)?
      ├── User sudah login → redirect ke /dashboard
      └── User belum login → lanjutkan navigasi
```

---

### 4.3 API Client (`lib/api-client.ts`)

Identik secara logika dengan `bp-fe-nextjs`, perbedaannya hanya cara akses store:

```
Axios Instance
├── baseURL        → VITE_API_URL + /api/v1
├── withCredentials: true   → cookie (refreshToken) ikut terkirim
│
├── Request Interceptor
│   └── Inject Authorization: Bearer {accessToken}
│       (diambil dari Pinia auth store)
│
└── Response Interceptor
    ├── Success → return response
    └── Error 401 →
        ├── Hit POST /api/v1/auth/refresh
        ├── Update accessToken di Pinia store
        └── Retry request yang gagal (1x)
```

---

### 4.4 Pinia Auth Store (`stores/auth.store.ts`)

```typescript
// stores/auth.store.ts
export const useAuthStore = defineStore('auth', () => {
  // State (Composition API style)
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const isLoading = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value)

  // Actions
  async function login(email: string, password: string): Promise<void> { ... }
  async function register(name: string, email: string, password: string): Promise<void> { ... }
  async function logout(): Promise<void> { ... }
  async function fetchMe(): Promise<void> { ... }
  function setAccessToken(token: string): void { ... }
  function reset(): void { ... }

  return { user, accessToken, isLoading, isAuthenticated, login, register, logout, fetchMe, setAccessToken, reset }
})
```

> Pinia Composition API style (bukan Options API) agar konsisten dengan cara penulisan Vue 3 modern.

---

### 4.5 Composables (`composables/`)

Composable adalah cara Vue untuk mengenkapsulasi logic yang reusable (setara custom hooks di React):

```typescript
// composables/useAuth.ts
// Wrapper tipis di atas Pinia store, untuk kemudahan di template
export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()

  async function loginAndRedirect(email: string, password: string) {
    await store.login(email, password)
    const redirect = router.currentRoute.value.query.redirect as string
    router.push(redirect || '/dashboard')
  }

  async function logoutAndRedirect() {
    await store.logout()
    router.push('/login')
  }

  return {
    user: computed(() => store.user),
    isAuthenticated: computed(() => store.isAuthenticated),
    isLoading: computed(() => store.isLoading),
    loginAndRedirect,
    logoutAndRedirect,
  }
}
```

---

### 4.6 Form Handling (VeeValidate + Zod)

```vue
<!-- views/auth/LoginView.vue -->
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

const loginSchema = toTypedSchema(z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
}))

const { handleSubmit, errors, isSubmitting } = useForm({
  validationSchema: loginSchema,
})

const { loginAndRedirect } = useAuth()

const onSubmit = handleSubmit(async (values) => {
  await loginAndRedirect(values.email, values.password)
})
</script>

<template>
  <form @submit="onSubmit">
    <input name="email" type="email" />
    <span>{{ errors.email }}</span>

    <input name="password" type="password" />
    <span>{{ errors.password }}</span>

    <button type="submit" :disabled="isSubmitting">Login</button>
  </form>
</template>
```

---

### 4.7 Auto Import (unplugin)

Dengan `unplugin-auto-import` dan `unplugin-vue-components`, tidak perlu import manual untuk:

```typescript
// Tidak perlu lagi tulis ini:
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { defineStore } from 'pinia'

// Langsung pakai saja di <script setup>
const count = ref(0)
const router = useRouter()
```

Komponen dari `shadcn-vue` juga auto-import dari folder `components/ui/`.

---

### 4.8 Halaman yang Tersedia (Out of the Box)

| Halaman | Route | Deskripsi |
|---|---|---|
| Redirect | `/` | Redirect otomatis ke `/dashboard` atau `/login` |
| Login | `/login` | Form login |
| Register | `/register` | Form register |
| Forgot Password | `/forgot-password` | Request reset password |
| Dashboard | `/dashboard` | Halaman utama setelah login |
| Profile | `/profile` | Edit profil user |
| Not Found | `/*` | Custom 404 page |

---

### 4.9 Type System

Identik dengan `bp-fe-nextjs` — menggunakan interface yang sama persis, karena mengikuti API Contract yang sama:

```typescript
// types/api.types.ts
interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: PaginationMeta
}

// types/auth.types.ts (identik dengan bp-fe-nextjs)
interface User {
  id: string
  name: string | null
  email: string
  role: 'ADMIN' | 'USER'
  isVerified: boolean
  createdAt: string
  updatedAt: string
}
```

---

## 5. Vite Configuration (`vite.config.ts`)

```typescript
// vite.config.ts — highlights
export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'],
      dts: 'src/auto-imports.d.ts',
    }),
    Components({
      dirs: ['src/components/ui'],
      dts: 'src/components.d.ts',
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 3000,
    proxy: {
      // Proxy /api ke backend di dev (opsional, jika tidak pakai CORS)
      '/api': {
        target: process.env.VITE_API_URL,
        changeOrigin: true,
      }
    }
  }
})
```

---

## 6. Environment Variables

```bash
# .env.example

# URL backend (wajib diisi)
# Semua env di Vue/Vite harus prefix VITE_ agar terekspos ke browser
VITE_API_URL=http://localhost:5000

# App name
VITE_APP_NAME=My App
```

> Sama seperti `bp-fe-nextjs`, hanya butuh **1 env variable** untuk mengganti backend.

---

## 7. Getting Started

```bash
# 1. Clone
git clone https://github.com/username/bp-fe-vue.git
cd bp-fe-vue

# 2. Install dependencies
npm install

# 3. Copy & isi environment variable
cp .env.example .env
# Edit .env: set VITE_API_URL ke URL backend kamu

# 4. Jalankan dev server
npm run dev

# Buka http://localhost:3000
```

---

## 8. Available Scripts

| Script | Deskripsi |
|---|---|
| `npm run dev` | Development server (Vite HMR) |
| `npm run build` | Build production ke `dist/` |
| `npm run preview` | Preview production build lokal |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format semua file |
| `npm run type-check` | TypeScript check (vue-tsc) |
| `npm run test` | Jalankan unit tests (Vitest) |
| `npm run test:ui` | Vitest UI |
| `npm run test:coverage` | Coverage report |

---

## 9. Acceptance Criteria

### Functional
- [ ] Login, register, logout berjalan tanpa error
- [ ] Route `/dashboard` redirect ke `/login` jika belum auth
- [ ] Route `/login` redirect ke `/dashboard` jika sudah auth
- [ ] Access token otomatis di-refresh saat expired
- [ ] Form validation menampilkan pesan error per field
- [ ] Toast notification muncul untuk success & error actions

### Non-Functional
- [ ] TypeScript strict mode, zero errors (`vue-tsc --noEmit`)
- [ ] Tidak ada `any` type eksplisit
- [ ] `npm run build` berhasil tanpa error
- [ ] Bundle size awal (initial JS) < 200KB (gzip)

### DX
- [ ] Cukup ubah `VITE_API_URL` untuk ganti backend
- [ ] Auto-import berjalan (tidak perlu import Vue/Router/Pinia manual)
- [ ] Hot Module Replacement (HMR) berjalan dengan baik

---

## 10. Perbedaan Penting: Vue vs Next.js untuk Developer

Jika kamu sudah familiar dengan `bp-fe-nextjs`, ini hal yang perlu diingat saat pakai `bp-fe-vue`:

| Konsep | Next.js (`bp-fe-nextjs`) | Vue (`bp-fe-vue`) |
|---|---|---|
| Routing | File-based (otomatis) | Manual di `router/routes.ts` |
| State | `useAuthStore()` (Zustand) | `useAuthStore()` (Pinia) — nama sama, API mirip |
| Auth Guard | `middleware.ts` (file khusus) | `beforeEach` di `router/guards.ts` |
| Composable | `useAuth()` hook | `useAuth()` composable — cara pakai sama |
| Template | JSX / TSX | `.vue` Single File Component |
| Env prefix | `NEXT_PUBLIC_` | `VITE_` |
| Server-side | Ada (SSR/SSG) | Tidak (murni SPA) |

---

## 11. Koneksi ke Backend

Kompatibel dengan semua backend yang mengikuti API Contract:

| Backend Boilerplate | Status |
|---|---|
| `bp-be-express` | ✅ Tested |
| `bp-be-nestjs` | 🔲 Planned |
| `bp-be-fastify` | 🔲 Planned |

---

*Dokumen ini mengacu pada PRD-00-master.md untuk API Contract dan standar global.*
