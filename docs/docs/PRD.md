# Product Requirements Document — Aglaomystic

## 1. Product overview
Aglaomystic membutuhkan website brand dan katalog e-commerce yang terhubung dengan CMS. Website menjadi pusat informasi, edukasi tanaman, penemuan produk, dan pengumpulan prospek pelanggan. Pemesanan/konsultasi diarahkan ke WhatsApp setelah pengunjung mengisi form.

## 2. Goals
- Meningkatkan kredibilitas dan citra premium brand Aglaomystic.
- Memudahkan calon pelanggan menemukan tanaman berdasarkan kategori.
- Menyediakan informasi produk dan edukasi perawatan tanaman.
- Mengumpulkan data prospek secara terstruktur.
- Memudahkan admin mengelola katalog, konten, pelanggan, dan pencatatan keuangan.
- Menyediakan insight performa website dan aktivitas inquiry.

## 3. Out of scope for initial release
- Payment gateway.
- Checkout/cart dan order fulfillment penuh.
- Sinkronisasi stok marketplace.
- Akuntansi/pajak formal.
- WhatsApp API untuk mengirim pesan otomatis dari server.
- Customer account/login.
Semua item di atas memerlukan persetujuan dan scope terpisah.

## 4. User roles
- Visitor/customer: melihat website, katalog, artikel, dan mengirim inquiry.
- Admin: mengelola seluruh data dan pengaturan.
- Optional editor/staff: hanya jika multi-role disetujui; dapat dibatasi ke konten, produk, dan leads.

## 5. Core modules
1. Public website and brand pages.
2. Product catalog and categories.
3. Plant education and care articles.
4. Services: consultation and offline plant service for Jabodetabek.
5. Customer inquiry form and WhatsApp handoff.
6. Admin CMS.
7. Leads/customer database.
8. Analytics.
9. Basic financial records and reports.

## 6. Success indicators
- Visitor can find a product and submit an inquiry without confusion.
- Every successful form submission is saved exactly once (with duplicate protection where practical).
- Admin can manage products and content without developer intervention.
- Analytics distinguishes page visits, WhatsApp button clicks, and submitted leads.
- Financial reports are derived from recorded data and clearly state their calculation basis.

## 7. Product assumptions
- Website language: Bahasa Indonesia.
- Currency: IDR.
- Primary conversion: inquiry to WhatsApp, not online payment.
- Service area: Jabodetabek for offline service; exact coverage and travel fees must be confirmed.
- Product stock behavior is configurable; no stock reservation is assumed.
