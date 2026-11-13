# Audit Repository — Fase 0

Tanggal: 2026-11-06

## Kondisi saat ini
- Next.js 16.4.5 (App Router, Turbopack), React 19.3, Tailwind 4, TypeScript strict, ESLint 9.
- `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching`. Data dinamis (cookies, DB) nanti harus dibungkus `<Suspense>` atau cache.
- Belum ada database, autentikasi, penyimpanan gambar, maupun test.
- Package manager: npm.

## Gap terhadap dokumen
| Area | Status |
|---|---|
| Design system dan layout | Dikerjakan di Fase 1 |
| Halaman publik (katalog, artikel, layanan) | Fase 2, rute di navigasi belum ada |
| Skema DB, inquiry, WhatsApp | Fase 3 |
| Auth admin dan CMS | Fase 4. `/admin` saat ini hanya shell tanpa proteksi dan tanpa data |
| Analitik dan keuangan | Fase 5 |
| Test | Belum ada. Tambahkan untuk validasi, otorisasi, lead, kalkulasi keuangan |

## Keputusan dan asumsi
- Database: PostgreSQL (dipilih user). Rencana: Drizzle ORM + migrasi. Penyedia hosting belum ditentukan.
- Auth admin dan storage gambar: belum diputuskan; tentukan sebelum Fase 4.
- Tanpa checkout, payment, atau reservasi stok (sesuai PRD).
- Bahasa Indonesia, IDR, `id-ID`, zona waktu default `Asia/Jakarta`.
- Foto dan konten saat ini placeholder berlabel "Contoh tampilan", bukan inventori asli.

## Risiko
- `/admin` terbuka sampai Fase 4. Jangan deploy publik sebelum auth ada.
- `cacheComponents` memengaruhi pola fetch data; baca docs caching sebelum Fase 3.
- Halaman `/styleguide` hanya aktif di development (404 di production).
- Turbopack memperingatkan lockfile di `/home/natah`; set `turbopack.root` jika mengganggu.

## Pertanyaan blocking (lihat OPEN_QUESTIONS.md)
Harga publik atau setelah inquiry, SKU publik, nomor WhatsApp resmi, format pesan WhatsApp, jumlah peran admin, hosting dan penyedia storage.

## Keputusan Fase 5 (2026-11-11)
- Keuangan dicatat manual (pemasukan, pengeluaran, kategori pengeluaran). Belum terhubung ke modul pesanan.
- Arus kas bersih = total pemasukan tercatat - total pengeluaran tercatat. Inquiry, klik, dan harga produk tidak dihitung sebagai pemasukan.
- `page_view` dikirim dari situs publik ke `/api/track`: ID sesi acak per tab (sessionStorage, tanpa cookie), referrer disimpan sebagai origin saja, IP tidak disimpan, bot dan halaman admin diabaikan, Do Not Track dihormati.
- Retensi event yang disarankan 13 bulan; belum ada job pembersihan otomatis.
- Ekspor: CSV untuk leads dan keuangan. Excel/PDF belum dibuat.

## Fase 6 — QA dan hardening (2026-11-11)
Diuji di dev server (curl, tanpa browser visual):
- Semua halaman publik 200; slug tidak ada 404; `/uploads/../` ditolak.
- `/admin/*` tanpa sesi atau dengan cookie palsu diarahkan ke login, tanpa data bocor.
- Login: password salah ditolak, password benar membuat sesi; seluruh halaman admin dan ekspor CSV 200 dengan sesi valid.
- Inquiry: validasi server (nama, nomor, persetujuan) bekerja; inquiry valid tersimpan sekali dengan event `inquiry_form_submitted`; tanpa nomor WA bisnis tampil pesan jelas.
- `/api/track` mencatat page_view, mengabaikan bot.
- Optimasi gambar `next/image` untuk foto upload berjalan.
- Data uji sudah dihapus.

Ditambahkan: sitemap, robots, canonical, Open Graph, JSON-LD (Organization, Product bila ada harga, Article, BreadcrumbList), produk contoh `noindex`, header keamanan, halaman error/404, target sentuh 44px, `scroll-padding-top` untuk header sticky, pembersihan sesi kedaluwarsa.

Bug diperbaiki: `npm run admin:create` gagal (top-level await).

Belum diuji: tampilan visual di 360/768/1024/1440, screen reader, upload foto lewat form CMS, Lighthouse.

## Modul edukasi dan hero (2026-11-11)
- Hero beranda memakai foto `background-aglaomystic.png` dari klien (bukan SVG: SVG yang diberikan hanya trace satu warna). Dikompres ke `public/images/hero-greenhouse.webp` (267 KB); `next/image` menyajikan AVIF/WebP per lebar layar. Focal point berbeda untuk mobile, tablet, dan desktop.
- Hub edukasi `/artikel`: artikel unggulan, seksi per artikel sesuai tata letak (standar, langkah bernomor, nilai berkolom), artikel lainnya, filter kategori, CTA katalog.
- CMS: kategori artikel, editor Tiptap, upload cover dan gambar dalam artikel, slug, SEO, status, tanggal publikasi (bisa terjadwal), pratinjau, artikel unggulan (hanya satu), urutan.
- HTML artikel disanitasi saat disimpan dan saat dirender (`lib/html.ts`).
- Konten 4 artikel dari brief klien diisi lewat `npm run db:seed-edukasi`, teks tidak diubah. Nama kategori (Filosofi, Panduan Perawatan, Hama & Penyakit) adalah label buatan dan bisa diganti admin.
- Empat gambar referensi visual tidak diterima; desain mengikuti design system yang ada. Artikel belum punya foto cover.
