# PRD — `bp-be-express`
## Express.js Backend Boilerplate

**Versi:** 1.0.0
**Tanggal:** 29 Mei 2026
**Status:** Active
**Bagian dari:** Universal Boilerplate Series
**Dokumen Induk:** PRD-00-master.md

---

## 1. Gambaran Umum

`bp-be-express` adalah backend boilerplate berbasis **Express.js 5** yang mengimplementasikan **API Contract Standard** (`bp-contract`) secara penuh. Repository ini berdiri sendiri sebagai REST API server, tidak tahu dan tidak peduli frontend apa yang akan menggunakannya.

---

## 2. Tech Stack

| Kategori | Teknologi | Versi |
|---|---|---|
| Framework | Express.js | 5.x |
| Language | TypeScript | 5.x (strict mode) |
| ORM | Prisma | 5.x |
| Database | PostgreSQL | 16.x |
| Validation | Zod | latest |
| Auth | JWT (jsonwebtoken) | latest |
| Password Hash | bcryptjs | latest |
| Logging | Winston + Morgan | latest |
| API Docs | Swagger (swagger-ui-express) | latest |
| Security | Helmet + CORS + express-rate-limit | latest |
| Environment | dotenv + Zod | latest |
| Testing | Vitest + Supertest | latest |
| Process Manager | ts-node-dev (dev) / tsx (prod) | latest |
| Linting | ESLint | latest |
| Formatting | Prettier | latest |

---

## 3. Struktur Folder

```
bp-be-express/
├── src/
│   ├── config/
│   │   ├── env.ts              # Validasi env dengan Zod (app crash jika kurang)
│   │   ├── database.ts         # Prisma client singleton
│   │   ├── cors.ts             # CORS options
│   │   └── swagger.ts          # Swagger/OpenAPI config
│   │
│   ├── modules/                # Fitur dikelompokkan per domain (tidak per layer)
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.schema.ts  # Zod schema untuk validasi request
│   │   └── users/
│   │       ├── users.routes.ts
│   │       ├── users.controller.ts
│   │       ├── users.service.ts
│   │       └── users.schema.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts      # Verifikasi JWT, inject req.user
│   │   ├── role.middleware.ts      # RBAC: requireRole('ADMIN')
│   │   ├── validate.middleware.ts  # Zod schema validation wrapper
│   │   ├── error.middleware.ts     # Global error handler
│   │   ├── not-found.middleware.ts # 404 handler
│   │   └── rate-limit.middleware.ts
│   │
│   ├── utils/
│   │   ├── response.ts         # sendSuccess() dan sendError() helper
│   │   ├── jwt.ts              # signAccessToken, signRefreshToken, verify
│   │   ├── hash.ts             # hashPassword, comparePassword
│   │   └── logger.ts           # Winston instance
│   │
│   ├── types/
│   │   ├── express.d.ts        # Extend Express Request (req.user)
│   │   └── common.types.ts
│   │
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── app.ts                  # Express app setup (middleware, routes)
│   └── server.ts               # HTTP server entry point
│
├── tests/
│   ├── setup.ts                # Test DB setup & teardown
│   ├── auth/
│   │   ├── auth.register.test.ts
│   │   ├── auth.login.test.ts
│   │   └── auth.refresh.test.ts
│   └── users/
│       └── users.crud.test.ts
│
├── .env.example
├── .eslintrc.json
├── .prettierrc
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## 4. Fitur Detail

### 4.1 Module Structure (Feature-Based)

Setiap domain memiliki 4 file dengan tanggung jawab yang jelas:

```
routes.ts      → Definisi endpoint + middleware chain
controller.ts  → Terima request, panggil service, kirim response
service.ts     → Business logic + database query (via Prisma)
schema.ts      → Zod schema untuk validasi request body/params/query
```

Tidak ada circular dependency antar module. Komunikasi antar module hanya lewat service.

---

### 4.2 Auth Module

#### Register Flow
```
POST /api/v1/auth/register
  1. Validate body (Zod schema)
  2. Cek email sudah terdaftar (conflict → 409)
  3. Hash password (bcrypt, salt: 12)
  4. Simpan user ke DB (Prisma)
  5. Return user (tanpa password)
```

#### Login Flow
```
POST /api/v1/auth/login
  1. Validate body (Zod schema)
  2. Cek user exist by email (not found → 401, pesan generik)
  3. Bandingkan password dengan hash (invalid → 401, pesan generik)
  4. Generate accessToken (JWT, 15 menit)
  5. Generate refreshToken (JWT, 7 hari)
  6. Simpan refreshToken ke DB (hashed)
  7. Set refreshToken sebagai HttpOnly Cookie
  8. Return { accessToken, user }
```

#### Refresh Token Flow
```
POST /api/v1/auth/refresh
  1. Baca refreshToken dari cookie
  2. Verify JWT signature
  3. Ambil user dari DB, bandingkan refreshToken (hash)
  4. Generate accessToken baru
  5. Return { accessToken }
```

#### Logout Flow
```
POST /api/v1/auth/logout
  1. Verify accessToken dari header (opsional, best effort)
  2. Hapus refreshToken dari DB (invalidate)
  3. Clear cookie
  4. Return 204 No Content
```

---

### 4.3 Middleware Stack

```
app.ts — Urutan middleware:

1.  helmet()                → Security headers
2.  cors(corsOptions)       → CORS whitelist
3.  express.json()          → Parse JSON body
4.  express.urlencoded()    → Parse URL-encoded body
5.  morgan()                → HTTP request logging
6.  rateLimiter             → 100 req/15 menit per IP
    │
    ├── /api/v1/auth        → authRoutes
    ├── /api/v1/users       → userRoutes (dilindungi authMiddleware)
    └── /api-docs           → Swagger UI
    │
7.  notFoundMiddleware       → 404 untuk route yang tidak ada
8.  errorMiddleware          → Global error handler (paling bawah)
```

---

### 4.4 Global Error Handler (`middleware/error.middleware.ts`)

Semua error di-throw menggunakan class `AppError` custom, lalu ditangkap oleh satu error handler di ujung middleware chain:

```typescript
class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public errors?: FieldError[]
  ) { super(message) }
}

// Contoh penggunaan di service
throw new AppError(409, 'Email sudah terdaftar')
throw new AppError(400, 'Validation error', zodErrors)
throw new AppError(401, 'Email atau password salah')
```

Error handler otomatis menangkap dan memformat response sesuai API Contract.

---

### 4.5 Response Helper (`utils/response.ts`)

```typescript
// Semua controller menggunakan helper ini (bukan res.json langsung)

sendSuccess(res, {
  statusCode: 200,
  message: 'Login berhasil',
  data: { accessToken, user }
})

sendSuccess(res, {
  statusCode: 200,
  message: 'Data user berhasil diambil',
  data: users,
  meta: { page: 1, limit: 10, total: 50, totalPages: 5 }
})

sendError(res, {
  statusCode: 400,
  message: 'Validation error',
  errors: [{ field: 'email', message: 'Email tidak valid' }]
})
```

---

### 4.6 Validation Middleware (`middleware/validate.middleware.ts`)

Zod schema dipakai sebagai middleware. Jika validasi gagal, otomatis throw `AppError(400)` dengan detail field error:

```typescript
// Cara pakai di routes
router.post(
  '/login',
  validate(loginSchema),       // ← middleware validasi
  authController.login         // ← controller baru jalan jika valid
)
```

---

### 4.7 RBAC Middleware (`middleware/role.middleware.ts`)

```typescript
// Chain: authMiddleware (verify token) → requireRole (check role)
router.get(
  '/',
  authMiddleware,
  requireRole('ADMIN'),
  usersController.getAll
)
```

---

### 4.8 Database Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id               String    @id @default(cuid())
  name             String?
  email            String    @unique
  password         String
  role             Role      @default(USER)
  isVerified       Boolean   @default(false)
  refreshTokenHash String?   // Disimpan hashed untuk keamanan
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  @@map("users")
}

enum Role {
  ADMIN
  USER
}
```

---

### 4.9 Logging Strategy (Winston)

```
Log Levels:
  error  → Kesalahan yang perlu diperhatikan (file: error.log)
  warn   → Peringatan (rate limit hit, suspicious activity)
  info   → Informasi umum (server start, request summary)
  debug  → Detail untuk debugging (hanya di NODE_ENV=development)

Output:
  Development → Console (colorized, human-readable)
  Production  → File (error.log + combined.log) + Console (JSON)
```

---

### 4.10 API Documentation (Swagger)

Tersedia otomatis di: `http://localhost:{PORT}/api-docs`

- Semua endpoint terdokumentasi dengan request/response schema
- Bisa langsung dicoba (Try it out) dari browser
- Swagger spec di-generate dari kode (JSDoc + swagger-jsdoc)

---

## 5. Environment Variables

```bash
# .env.example

# App
NODE_ENV=development
PORT=5000

# Frontend URL (untuk CORS whitelist)
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/bp_db"

# JWT
JWT_ACCESS_SECRET=ganti-dengan-string-random-panjang-untuk-access
JWT_REFRESH_SECRET=ganti-dengan-string-random-panjang-untuk-refresh
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cookie
COOKIE_SECURE=false          # Set true di production (HTTPS only)
COOKIE_SAME_SITE=lax
```

Semua variable divalidasi dengan Zod saat startup. App **tidak akan jalan** jika ada variable yang hilang atau salah tipe.

---

## 6. Security Checklist

| Item | Implementasi |
|---|---|
| Password hashing | bcryptjs, salt rounds: 12 |
| JWT signing | HS256, secret dari env |
| Refresh token storage | Disimpan sebagai hash di DB |
| HttpOnly Cookie | Untuk refresh token |
| Helmet.js | Security headers (CSP, HSTS, dll) |
| CORS Whitelist | Hanya origin di `FRONTEND_URL` |
| Rate Limiting | 100 req / 15 menit per IP |
| Input Validation | Zod schema di setiap endpoint |
| SQL Injection | Dicegah otomatis oleh Prisma ORM |
| Error Messages | Pesan generik untuk auth errors (no enumeration) |
| Env Validation | Crash early jika config tidak lengkap |

---

## 7. Getting Started

```bash
# 1. Clone
git clone https://github.com/username/bp-be-express.git
cd bp-be-express

# 2. Install dependencies
npm install

# 3. Copy & isi environment variable
cp .env.example .env
# Edit .env: minimal isi DATABASE_URL dan JWT secrets

# 4. Jalankan PostgreSQL (via Docker, paling cepat)
docker run -d \
  --name bp-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=bp_db \
  -p 5432:5432 \
  postgres:16-alpine

# 5. Generate Prisma client + jalankan migration
npm run db:generate
npm run db:migrate

# 6. (Opsional) Seed data dummy
npm run db:seed

# 7. Jalankan dev server
npm run dev

# API berjalan di http://localhost:5000
# Swagger docs di http://localhost:5000/api-docs
```

---

## 8. Available Scripts

| Script | Deskripsi |
|---|---|
| `npm run dev` | Development server dengan hot reload (ts-node-dev) |
| `npm run build` | Compile TypeScript ke `dist/` |
| `npm run start` | Jalankan compiled production build |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format semua file |
| `npm run type-check` | TypeScript check tanpa compile |
| `npm run test` | Jalankan semua tests |
| `npm run test:watch` | Watch mode |
| `npm run test:coverage` | Coverage report |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Jalankan migration (dev) |
| `npm run db:migrate:prod` | Jalankan migration (production) |
| `npm run db:studio` | Buka Prisma Studio |
| `npm run db:seed` | Seed data dummy |
| `npm run db:reset` | Reset DB (hati-hati!) |

---

## 9. Acceptance Criteria

### API Contract Compliance
- [ ] Semua endpoint Auth tersedia dan berjalan sesuai spec
- [ ] Semua endpoint Users tersedia dan berjalan sesuai spec
- [ ] Semua response menggunakan format envelope yang benar
- [ ] HTTP status code sesuai convention

### Auth & Security
- [ ] Login berhasil: return accessToken + set HttpOnly Cookie
- [ ] Refresh token berjalan tanpa error
- [ ] Route protected return 401 jika tanpa token
- [ ] Route ADMIN return 403 jika role USER mencoba akses
- [ ] Rate limiter aktif (bisa ditest dengan > 100 request cepat)

### Reliability
- [ ] App crash dengan pesan jelas jika `.env` tidak lengkap
- [ ] Semua Zod validation error menghasilkan response 400 yang informatif
- [ ] Tidak ada unhandled promise rejection
- [ ] Code coverage tests minimal 70% untuk `auth` module

### DX
- [ ] Swagger docs lengkap dan bisa dicoba langsung
- [ ] `npm run dev` berjalan dalam < 10 detik
- [ ] Prisma Studio bisa diakses untuk inspect data

---

## 10. Koneksi ke Frontend

Boilerplate ini kompatibel dengan semua frontend yang mengikuti API Contract:

| Frontend Boilerplate | Status |
|---|---|
| `bp-fe-nextjs` | ✅ Tested |
| `bp-fe-nuxt` | 🔲 Planned |
| `bp-fe-vue` | 🔲 Planned |

---

*Dokumen ini mengacu pada PRD-00-master.md untuk API Contract dan standar global.*
