# syntax=docker/dockerfile:1.7

# ---------- Stage 1: build ----------
FROM node:22-alpine AS builder

WORKDIR /app

# Install deps yang dibutuhkan Prisma engines
RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
COPY tsconfig.json ./
COPY src ./src

RUN npm ci
RUN npx prisma generate --schema=src/prisma/schema.prisma
RUN npm run build

# Salin schema prisma ke dist supaya bisa dipakai migrate deploy
RUN cp -R src/prisma dist/prisma

# ---------- Stage 2: prune deps ----------
FROM node:22-alpine AS deps

WORKDIR /app
RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
RUN npm ci --omit=dev
# Generate Prisma client lagi untuk node_modules production
COPY --from=builder /app/src/prisma ./src/prisma
RUN npx prisma generate --schema=src/prisma/schema.prisma

# ---------- Stage 3: runtime ----------
FROM node:22-alpine AS runtime

ENV NODE_ENV=production
WORKDIR /app

RUN apk add --no-cache openssl libc6-compat tini \
  && addgroup -S app && adduser -S app -G app

COPY --from=deps    /app/node_modules ./node_modules
COPY --from=builder /app/dist          ./dist
COPY --from=builder /app/src/prisma    ./src/prisma
COPY package*.json ./

USER app
EXPOSE 5000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["sh", "-c", "npx prisma migrate deploy --schema=src/prisma/schema.prisma && node dist/server.js"]
