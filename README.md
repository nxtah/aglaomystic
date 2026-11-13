# Aglaomystic

Website katalog tanaman + CMS. Alur utama: pengunjung mengisi formulir inquiry, data disimpan, lalu diarahkan ke WhatsApp. Tidak ada keranjang atau pembayaran online.

Stack: Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, PostgreSQL + Drizzle ORM, Zod, Vitest.

## Setup lokal

Butuh Node.js 20.9+ dan Docker.

```bash
npm install
cp .env.example .env.local          # sesuaikan bila perlu
docker compose up -d                # Postgres di 127.0.0.1:5434
set -a; . ./.env.local; set +a
npx drizzle-kit migrate             # buat tabel
npm run db:seed                     # opsional: data contoh (is_seed = true)
npm run db:seed-edukasi             # 4 artikel edukasi resmi (aman dijalankan ulang)
npm run admin:create -- email@domain.com "Nama Admin"   # password acak dicetak sekali
npm run dev
```

Buka `/admin/login`, lalu isi nomor WhatsApp bisnis di **Pengaturan**.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` / `build` / `start` | Development, build production, jalankan build |
| `npm run lint` / `typecheck` / `test` | ESLint, TypeScript, unit test |
| `npx drizzle-kit generate` | Buat migrasi setelah mengubah `lib/db/schema.ts` |
| `npx drizzle-kit migrate` | Terapkan migrasi (butuh `DATABASE_URL` di environment) |
| `npm run db:seed` | Isi data contoh |
| `npm run db:seed-edukasi` | Isi artikel edukasi resmi; artikel yang sudah ada tidak ditimpa |
| `npm run admin:create -- email "Nama" [password]` | Buat atau reset password admin |

## Environment variables

| Nama | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya | Koneksi PostgreSQL. Hanya dipakai di server. |
| `NEXT_PUBLIC_SITE_URL` | Ya (production) | URL publik, dipakai untuk canonical, sitemap, dan structured data. |
| `WHATSAPP_NUMBER` | Tidak | Cadangan bila nomor di Pengaturan CMS kosong. Format `628…`. |

## Struktur

- `app/(public)` situs publik, `app/admin/(panel)` CMS (dilindungi), `app/admin/login`.
- `lib/db/schema.ts` skema; `drizzle/` file migrasi.
- `lib/queries/public.ts` query publik (cache, tanpa kolom privat seperti harga modal).
- `lib/auth.ts` sesi admin; `proxy.ts` hanya redirect cepat, validasi ada di `requireAdmin()`.
- `lib/storage.ts` penyimpanan foto upload (disk lokal `uploads/`).

## Deploy (production)

1. Siapkan PostgreSQL terkelola (backup harian aktif) dan isi `DATABASE_URL`.
2. Set `NEXT_PUBLIC_SITE_URL` ke domain final (HTTPS).
3. Jalankan `npx drizzle-kit migrate` terhadap DB production sebelum rilis.
4. `npm run build && npm run start` di server Node, di belakang reverse proxy HTTPS.
5. Buat akun admin dengan `npm run admin:create`. Jalankan `db:seed-edukasi` sekali. Jangan jalankan `db:seed` di production.

Catatan sebelum production:
- **Foto upload** disimpan di disk (`uploads/`). Wajib disk persisten (VPS) atau ganti `lib/storage.ts` ke S3/R2 untuk hosting serverless.
- **Rate limit** in-memory per proses. Untuk lebih dari satu instance, pindahkan ke Redis/DB.
- **Kebijakan privasi** di `/privasi` masih placeholder; isi sebelum formulir dibuka untuk publik.
- **Retensi analitik**: event tidak dihapus otomatis. Saran: hapus event lebih dari 13 bulan secara berkala.
