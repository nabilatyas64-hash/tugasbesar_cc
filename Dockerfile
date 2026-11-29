# ---------- Stage 1: test ----------
# Dipakai Jenkins di stage Test: docker build --target test .
FROM node:22-alpine AS test
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm test

# ---------- Stage 2: runtime (image yang di-push ke Docker Hub) ----------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8000

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY public ./public
COPY knexfile.js ./
COPY migrations ./migrations
COPY seeds ./seeds

EXPOSE 8000

# Migrasi + seed dulu (seed aman diulang), baru jalankan server.
# Tanpa ini tabel belum ada -> POST /api/guest gagal -> "Gagal menyiapkan sesi".
CMD ["sh", "-c", "npx knex migrate:latest && npx knex seed:run && node src/server.js"]
