# bp-be-express

Express.js Backend Boilerplate — bagian dari **Universal Boilerplate Series**. Repository ini mengimplementasikan API Contract Standard (`PRD-00-master.md`) sehingga kompatibel dengan semua frontend boilerplate (`bp-fe-nextjs`, `bp-fe-nuxt`, dll) tanpa modifikasi.

---

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework | Express.js 5 |
| Language | TypeScript 5 (strict mode) |
| ORM | Prisma 5 |
| Database | PostgreSQL 16 |
| Validation | Zod |
| Auth | JWT + bcryptjs (HttpOnly refresh cookie) |
| Logging | Winston + Morgan |
| Docs | Swagger UI (`/api-docs`) |
| Security | Helmet + CORS + express-rate-limit |
| Testing | Vitest + Supertest |

---

## Struktur Folder

```
src/
├── config/         # env, database, cors, swagger
├── modules/
│   ├── auth/       # routes / controller / service / schema
│   └── users/
├── middleware/     # auth, role, validate, error, not-found, rate-limit
├── utils/          # response, jwt, hash, logger
├── types/          # express.d.ts, common types
├── prisma/         # schema.prisma + seed
├── app.ts          # Express factory
└── server.ts       # HTTP entrypoint
tests/
├── auth/           # register, login, refresh
└── users/          # CRUD
```

---

## Local Development

Prasyarat: Node.js 20+, PostgreSQL 16 yang berjalan di mesin lokal/Docker.

```bash
# 1. Install dependencies
npm install

# 2. Salin environment & isi value-nya
cp .env.example .env
# minimal: DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET

# 3. Jalankan PostgreSQL lokal (contoh: Docker one-liner)
docker run -d --name bp-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=bp_db \
  -p 5432:5432 \
  postgres:16-alpine

# 4. Generate Prisma client + migrate
npm run db:generate
npm run db:migrate

# 5. (Opsional) Seed user dummy
npm run db:seed

# 6. Jalankan dev server
npm run dev
```

Server berjalan di `http://localhost:5000` dan Swagger di `http://localhost:5000/api-docs`.

---

## Deployment ke Server (Docker Compose)

`docker-compose.yml` di repo ini ditujukan untuk **deployment server**, bukan local dev. Compose akan menjalankan API + PostgreSQL dalam jaringan internal yang sama.

```bash
# Di server
git clone <repo> && cd bp-be-express
cp .env.production.example .env
# edit .env: set FRONTEND_URL, JWT secrets, POSTGRES_PASSWORD, dll

docker compose up -d --build
docker compose logs -f api
```

Yang otomatis dilakukan saat container start:
- `prisma migrate deploy` (apply migrations)
- `node dist/server.js`

Healthcheck tersedia di `GET /health`.

---

## Environment Variables

Semua var divalidasi dengan Zod saat startup — app crash dengan pesan jelas jika ada yang missing/invalid.

| Variable | Wajib | Default | Deskripsi |
|---|---|---|---|
| `NODE_ENV` | – | `development` | `development` / `test` / `production` |
| `PORT` | – | `5000` | Port HTTP server |
| `FRONTEND_URL` | ✅ | – | Origin yang diizinkan CORS (multi: pisah koma) |
| `DATABASE_URL` | ✅ | – | Postgres connection string |
| `JWT_ACCESS_SECRET` | ✅ | – | Min 16 karakter |
| `JWT_REFRESH_SECRET` | ✅ | – | Min 16 karakter |
| `JWT_ACCESS_EXPIRES_IN` | – | `15m` | Format `15m`, `1h`, `7d`, dll |
| `JWT_REFRESH_EXPIRES_IN` | – | `7d` | |
| `COOKIE_SECURE` | – | `false` | Set `true` di production (HTTPS) |
| `COOKIE_SAME_SITE` | – | `lax` | `lax` / `strict` / `none` |

---

## API Endpoints

Base URL: `http://localhost:{PORT}/api/v1`

### Auth

| Method | Endpoint | Body | Auth |
|---|---|---|---|
| `POST` | `/auth/register` | `{name, email, password}` | – |
| `POST` | `/auth/login` | `{email, password}` | – |
| `POST` | `/auth/refresh` | – (via cookie) | – |
| `POST` | `/auth/logout` | – | ✅ |
| `GET` | `/auth/me` | – | ✅ |
| `POST` | `/auth/forgot-password` | `{email}` | – |
| `POST` | `/auth/reset-password` | `{token, password}` | – |

### Users

| Method | Endpoint | Auth | Role |
|---|---|---|---|
| `GET` | `/users` | ✅ | ADMIN |
| `GET` | `/users/:id` | ✅ | ADMIN / self |
| `PATCH` | `/users/:id` | ✅ | ADMIN / self |
| `DELETE` | `/users/:id` | ✅ | ADMIN |

### Response Envelope

```jsonc
// Success
{ "success": true, "message": "...", "data": {...}, "meta": {...} }

// Error
{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }
```

---

## Auth Flow

1. **Login** → BE return `accessToken` (15m) di body + `refreshToken` (7d) sebagai HttpOnly Cookie.
2. **Setiap request** → FE attach `Authorization: Bearer <accessToken>`.
3. **Saat 401** → FE hit `POST /auth/refresh` (cookie ikut otomatis), terima `accessToken` baru, retry request.
4. **Logout** → BE invalidate `refreshTokenHash` di DB, clear cookie.

---

## Available Scripts

| Script | Deskripsi |
|---|---|
| `npm run dev` | Dev server dengan hot reload |
| `npm run build` | Compile TS → `dist/` |
| `npm run start` | Jalankan production build |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` | Prettier |
| `npm run type-check` | TypeScript check tanpa compile |
| `npm test` | Jalankan semua test |
| `npm run test:watch` | Watch mode |
| `npm run test:coverage` | Coverage report |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Migrate (dev) |
| `npm run db:migrate:prod` | Migrate (production) |
| `npm run db:studio` | Buka Prisma Studio |
| `npm run db:seed` | Seed user dummy |
| `npm run db:reset` | Reset DB (hati-hati) |

---

## Testing

```bash
npm test                # Jalankan sekali
npm run test:watch      # Watch mode
npm run test:coverage   # Dengan coverage (threshold 70%)
```

Test memakai mock Prisma — tidak butuh DB asli untuk dijalankan.

---

## Security Highlights

- Password hashing bcryptjs (salt rounds 12)
- Refresh token disimpan **hashed** di DB
- HttpOnly cookie untuk refresh token
- Helmet (CSP, HSTS, dll)
- CORS whitelist via `FRONTEND_URL`
- Rate limiter: 100 req/15m global, 20 req/15m untuk endpoint auth
- Zod validation di setiap endpoint
- Generic auth error message (no email enumeration)
- Env-validation crash early kalau config tidak lengkap

---

## Compatibility

| Frontend | Status |
|---|---|
| `bp-fe-nextjs` | ✅ |
| `bp-fe-nuxt` | 🔲 planned |
| `bp-fe-vue` | 🔲 planned |

Selama frontend mengikuti API Contract di `PRD-00-master.md`, BE ini siap dipakai.

---

## Acuan

- `PRD-00-master.md` — API Contract & standar global
- `PRD-02-be-express.md` — Spesifikasi detail backend ini

