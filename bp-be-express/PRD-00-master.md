# PRD — Universal Boilerplate Series
## Master Document (v2.0 — Separated Architecture)

**Versi:** 2.0.0
**Tanggal:** 29 Mei 2026
**Status:** Active
**Author:** —

---

## 1. Visi & Misi

### 1.1 Visi

> *"Mulai project baru dalam waktu < 30 menit, dengan stack apapun, tanpa setup dari nol."*

### 1.2 Misi

Membangun ekosistem boilerplate yang **modular, saling-kompatibel, dan production-ready** — di mana setiap frontend bisa dipasangkan dengan backend manapun tanpa modifikasi, karena semua mengikuti satu standar API contract yang sama.

### 1.3 Prinsip Desain

| Prinsip | Penjelasan |
|---|---|
| **Plug & Play** | Clone → copy `.env` → jalankan. Selesai. |
| **Interoperable** | Semua FE boilerplate bisa dipairing dengan semua BE boilerplate |
| **Opinionated tapi tidak memaksa** | Best practices sudah ada, tapi mudah di-override |
| **Production-ready dari hari pertama** | Security, logging, error handling sudah included |
| **Minimal magic** | Kode harus mudah dibaca dan dipahami tanpa dokumentasi tambahan |

---

## 2. Arsitektur Keseluruhan

### 2.1 Strategi: Separated Repos + API Contract Standard

Setiap frontend dan backend adalah **repository yang independen**. Keduanya bisa berjalan sendiri maupun dikombinasikan. Yang menyatukan mereka adalah **satu API Contract** (`api-contract-v1.yaml`) yang wajib diikuti oleh semua backend boilerplate.

```
┌─────────────────────────────────────────────────────────────┐
│                    UNIVERSAL BOILERPLATE SERIES              │
│                                                             │
│  FRONTEND REPOS               BACKEND REPOS                 │
│  ─────────────────            ─────────────────             │
│  □ bp-fe-nextjs       ←──┐    □ bp-be-express               │
│  □ bp-fe-nuxt         ←──┼──→ □ bp-be-nestjs      (future)  │
│  □ bp-fe-vue          ←──┤    □ bp-be-fastify      (future) │
│  □ bp-fe-remix        ←──┘    □ bp-be-hono         (future) │
│  □ bp-fe-sveltekit   (future)                               │
│                                                             │
│              ↕  Semua terhubung lewat  ↕                    │
│         ┌─────────────────────────────────┐                 │
│         │    api-contract-v1.yaml         │                 │
│         │   (OpenAPI 3.1 Specification)   │                 │
│         └─────────────────────────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Repository Naming Convention

```
bp-fe-{framework}      # Frontend boilerplates
bp-be-{framework}      # Backend boilerplates
bp-contract            # API Contract & shared spec (OpenAPI)
```

Contoh:
- `bp-fe-nextjs` → Next.js frontend boilerplate
- `bp-be-express` → Express.js backend boilerplate
- `bp-contract` → API Contract repository

### 2.3 Cara Pakai (End-to-End)

```bash
# Scenario: Pakai Next.js + Express
git clone https://github.com/username/bp-fe-nextjs my-app-web
git clone https://github.com/username/bp-be-express my-app-api

# Setup backend
cd my-app-api && cp .env.example .env && npm install && npm run dev

# Setup frontend
cd ../my-app-web && cp .env.example .env && npm install && npm run dev

# DONE — http://localhost:3000 & http://localhost:5000


# Scenario: Ganti backend ke NestJS (tanpa ubah frontend sama sekali)
git clone https://github.com/username/bp-be-nestjs my-app-api-v2
cd my-app-api-v2 && cp .env.example .env && npm install && npm run dev
# Frontend tidak perlu disentuh karena API contract sama persis
```

---

## 3. API Contract Standard

> Ini adalah **inti dari seluruh ekosistem**. Semua backend boilerplate WAJIB mengimplementasikan contract ini.

### 3.1 Base URL & Versioning

```
http://localhost:{PORT}/api/v1
```

Semua endpoint dimulai dengan prefix `/api/v1`.

### 3.2 Standard Response Envelope

**Semua response** dari semua backend boilerplate menggunakan format ini tanpa terkecuali:

```typescript
// ✅ Success Response
{
  "success": true,
  "message": "string",          // Human-readable message
  "data": {} | [] | null,       // Actual payload
  "meta": {                     // Opsional, hanya untuk list/pagination
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}

// ❌ Error Response
{
  "success": false,
  "message": "string",          // Error summary
  "errors": [                   // Opsional, untuk validation errors
    {
      "field": "email",
      "message": "Email tidak valid"
    }
  ]
}
```

### 3.3 Auth Endpoints (Wajib diimplementasi semua BE)

| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | `{name, email, password}` | `{user}` | ❌ |
| `POST` | `/api/v1/auth/login` | `{email, password}` | `{accessToken, user}` | ❌ |
| `POST` | `/api/v1/auth/logout` | — | `{}` | ✅ |
| `POST` | `/api/v1/auth/refresh` | — (via cookie) | `{accessToken}` | ❌ |
| `GET` | `/api/v1/auth/me` | — | `{user}` | ✅ |
| `POST` | `/api/v1/auth/forgot-password` | `{email}` | `{}` | ❌ |
| `POST` | `/api/v1/auth/reset-password` | `{token, password}` | `{}` | ❌ |

### 3.4 User Endpoints (Wajib diimplementasi semua BE)

| Method | Endpoint | Deskripsi | Auth | Role |
|---|---|---|---|---|
| `GET` | `/api/v1/users` | List semua user | ✅ | ADMIN |
| `GET` | `/api/v1/users/:id` | Get user by ID | ✅ | ADMIN / diri sendiri |
| `PATCH` | `/api/v1/users/:id` | Update user | ✅ | ADMIN / diri sendiri |
| `DELETE` | `/api/v1/users/:id` | Hapus user | ✅ | ADMIN |

### 3.5 HTTP Status Code Convention

| Kondisi | Status Code |
|---|---|
| Success (data returned) | `200 OK` |
| Success (resource created) | `201 Created` |
| Success (no content) | `204 No Content` |
| Validation error | `400 Bad Request` |
| Unauthenticated | `401 Unauthorized` |
| Forbidden (no permission) | `403 Forbidden` |
| Not found | `404 Not Found` |
| Conflict (duplicate) | `409 Conflict` |
| Server error | `500 Internal Server Error` |

### 3.6 Auth Mechanism Standard

```
┌─────────────────────────────────────────────────────────────┐
│                    AUTH FLOW STANDARD                       │
│                                                             │
│  1. Login → BE returns:                                     │
│     - accessToken (15 menit) → disimpan di memory/state FE  │
│     - refreshToken (7 hari)  → HttpOnly Cookie              │
│                                                             │
│  2. Setiap request → FE attach:                             │
│     Authorization: Bearer {accessToken}                     │
│                                                             │
│  3. Saat accessToken expired (401):                         │
│     - FE otomatis hit POST /api/v1/auth/refresh             │
│     - BE baca refreshToken dari cookie, kembalikan token baru│
│     - FE retry request yang gagal tadi                      │
│                                                             │
│  4. Logout → BE invalidate refreshToken di database         │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Data Model Standard

Semua backend boilerplate menggunakan data model User yang sama (field names & types identik):

```typescript
interface User {
  id: string           // cuid / uuid
  name: string | null
  email: string        // unique
  role: "ADMIN" | "USER"
  isVerified: boolean
  createdAt: string    // ISO 8601
  updatedAt: string    // ISO 8601
  // password tidak pernah di-return ke FE
}
```

---

## 5. Roadmap Boilerplate

### Phase 1 — Foundation (Sekarang)

| Repo | Status | Target |
|---|---|---|
| `bp-contract` | 🔲 Planned | Q2 2026 |
| `bp-fe-nextjs` | 🔲 Planned | Q2 2026 |
| `bp-be-express` | 🔲 Planned | Q2 2026 |

### Phase 2 — Expand Frontend

| Repo | Status | Target |
|---|---|---|
| `bp-fe-nuxt` | 🔲 Planned | Q3 2026 |
| `bp-fe-vue` | 🔲 Planned | Q3 2026 |
| `bp-fe-remix` | 🔲 Planned | Q4 2026 |

### Phase 3 — Expand Backend

| Repo | Status | Target |
|---|---|---|
| `bp-be-nestjs` | 🔲 Planned | Q3 2026 |
| `bp-be-fastify` | 🔲 Planned | Q4 2026 |
| `bp-be-hono` | 🔲 Planned | Q4 2026 |

### Phase 4 — Other Languages

| Repo | Stack | Target |
|---|---|---|
| `bp-be-golang` | Go + Gin/Fiber | 2027 |
| `bp-be-python` | Python + FastAPI | 2027 |
| `bp-be-java` | Spring Boot | 2027 |

---

## 6. Compatibility Matrix

Tabel ini menunjukkan kombinasi FE + BE yang sudah ditest dan kompatibel:

| | `bp-be-express` | `bp-be-nestjs` | `bp-be-fastify` | `bp-be-hono` |
|---|---|---|---|---|
| **bp-fe-nextjs** | ✅ v1.0 | 🔲 | 🔲 | 🔲 |
| **bp-fe-nuxt** | 🔲 | 🔲 | 🔲 | 🔲 |
| **bp-fe-vue** | 🔲 | 🔲 | 🔲 | 🔲 |
| **bp-fe-remix** | 🔲 | 🔲 | 🔲 | 🔲 |

---

*Dokumen ini adalah living document. Setiap penambahan boilerplate baru harus mengacu ke dokumen ini.*
