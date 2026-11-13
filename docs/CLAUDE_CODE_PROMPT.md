Baca `CLAUDE.md` dan seluruh dokumen di folder `docs/` terlebih dahulu.

Sebelum menulis kode:
1. Audit repository ini: framework, package manager, struktur folder, routing, styling, database, autentikasi, deployment, dan fitur yang sudah berjalan.
2. Cocokkan kondisi repository dengan kebutuhan Aglaomystic pada dokumen.
3. Jangan mengganti stack atau menghapus fitur existing hanya demi mengikuti asumsi baru.
4. Buat ringkasan arsitektur saat ini, gap analysis, risiko, dan rencana implementasi per fase.
5. Tanyakan hanya keputusan yang benar-benar blocking. Untuk detail non-blocking, pilih default yang aman dan dokumentasikan asumsi.

Setelah audit disetujui, implementasikan bertahap sesuai `docs/IMPLEMENTATION_PLAN.md`. Mulai dari fondasi dan design system, lalu public website, database dan form WhatsApp, CMS, analytics, dan laporan keuangan. Jangan membuat semua fitur dalam satu perubahan besar.

Target hasil: website Aglaomystic yang production-minded, responsive, cepat, accessible, SEO-friendly, dan visualnya sangat dekat dengan kualitas serta prinsip desain The Sill—tetapi tetap memiliki identitas, konten, foto, dan komponen orisinal Aglaomystic.

Setiap fase wajib diuji. Jangan mengisi dashboard dengan angka dummy seolah-olah itu data sungguhan. Jangan mengimplementasikan payment gateway atau checkout otomatis sebelum ada persetujuan client.
