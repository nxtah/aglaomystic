# Aglaomystic — Claude Code Project Kit

Dokumen pendukung untuk membangun website e-commerce katalog + CMS Aglaomystic.

## Cara menggunakan
1. Ekstrak folder ini ke root repository project Aglaomystic.
2. Buka repository menggunakan Claude Code.
3. Jalankan prompt awal di `CLAUDE_CODE_PROMPT.md`.
4. Minta Claude membaca `CLAUDE.md` dan seluruh dokumen di `docs/` sebelum mengubah kode.
5. Kerjakan per fase sesuai `docs/IMPLEMENTATION_PLAN.md`. Jangan meminta seluruh sistem dibuat sekaligus dalam satu langkah.

## Prinsip penting
- Jadikan The Sill sebagai referensi arah visual dan pengalaman belanja: clean, editorial, premium, botanical, whitespace lega, foto produk besar, navigasi sederhana.
- Jangan menyalin source code, logo, teks, foto, atau identitas The Sill. Bangun identitas Aglaomystic sendiri.
- Jika repository sudah berisi aplikasi, pertahankan stack, struktur, fitur, route, dan konfigurasi yang sudah ada kecuali memang perlu diubah dan disetujui.
- Jangan mengarang integrasi eksternal. Gunakan environment variables dan dokumentasikan setup.
- Jangan menandai fitur selesai sebelum diuji.

## Isi kit
- `CLAUDE.md`: aturan kerja Claude Code.
- `CLAUDE_CODE_PROMPT.md`: prompt pertama untuk Claude.
- `docs/PRD.md`: product requirements.
- `docs/DESIGN_SYSTEM.md`: visual direction dan UI rules.
- `docs/PUBLIC_WEBSITE.md`: halaman dan fitur website publik.
- `docs/ADMIN_CMS.md`: spesifikasi CMS/admin.
- `docs/DATABASE_SCHEMA.md`: rancangan entitas dan relasi data.
- `docs/USER_FLOWS.md`: alur pelanggan dan admin.
- `docs/SECURITY_AND_NONFUNCTIONAL.md`: keamanan, performa, SEO, aksesibilitas.
- `docs/IMPLEMENTATION_PLAN.md`: tahapan implementasi.
- `docs/ACCEPTANCE_CRITERIA.md`: checklist penerimaan.
- `docs/OPEN_QUESTIONS.md`: hal yang harus dikonfirmasi ke client.
