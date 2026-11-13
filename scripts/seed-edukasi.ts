// Konten edukasi resmi dari klien (copywriting tidak boleh diubah). Idempoten: artikel/kategori
// yang slug-nya sudah ada tidak ditimpa, sehingga suntingan admin lewat CMS aman.
// Jalankan: npm run db:seed-edukasi
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as s from "../lib/db/schema";

const categories = [
  { slug: "filosofi", name: "Filosofi", sortOrder: 0 },
  { slug: "panduan-perawatan", name: "Panduan Perawatan", sortOrder: 1 },
  { slug: "hama-dan-penyakit", name: "Hama & Penyakit", sortOrder: 2 },
];

const articles = [
  {
    slug: "hijau-itu-menenangkan-merawat-itu-membahagiakan",
    title: "Hijau Itu Menenangkan, Merawat Itu Membahagiakan",
    category: "filosofi",
    layout: "standard" as const,
    isFeatured: true,
    sortOrder: 0,
    content: [
      "<p>Di balik setiap helai daun yang tumbuh, ada proses sabar yang mengajarkan kita arti perhatian.</p>",
      "<p>Tanaman bukan sekadar hiasan...<br>Ia adalah terapi, penenang pikiran, dan sumber energi positif di rumahmu.</p>",
      "<h2>Tahukah kamu?</h2>",
      "<p>Merawat tanaman bisa membantu:</p>",
      "<ul><li>Mengurangi stres</li><li>Meningkatkan fokus</li><li>Membuat suasana rumah lebih segar &amp; hidup</li><li>Melatih konsistensi dan rasa tanggung jawab</li></ul>",
      "<p>Mulailah dari satu pot kecil.<br>Satu daun yang tumbuh hari ini, bisa jadi alasan kamu tersenyum besok.</p>",
      "<p>Karena mencintai tanaman...<br>berarti mencintai proses, ketenangan, dan kehidupan itu sendiri.</p>",
      "<p><strong>Yuk, mulai koleksi dan rawat tanamanmu hari ini!</strong></p>",
    ].join(""),
  },
  {
    slug: "cara-merawat-aglaonema",
    title: "Cara Merawat Aglaonema Agar Tumbuh Subur & Cantik",
    category: "panduan-perawatan",
    layout: "steps" as const,
    isFeatured: false,
    sortOrder: 1,
    content: [
      ["Pencahayaan yang Tepat", "Aglaonema menyukai cahaya terang tapi tidak langsung. Hindari sinar matahari langsung karena bisa membuat daun terbakar. Letakkan di tempat teduh terang atau dekat jendela."],
      ["Penyiraman yang Bijak", "Siram saat media tanam mulai kering (± 2–3 hari sekali tergantung cuaca). Jangan terlalu sering agar akar tidak busuk. Pastikan pot memiliki drainase baik."],
      ["Media Tanam Ideal", "Gunakan campuran porous seperti: sekam bakar + cocopeat + pasir + sedikit kompos. Media harus gembur agar akar bisa 'bernapas'."],
      ["Suhu &amp; Kelembapan", "Suhu ideal: 18–30°C. Aglaonema suka kelembapan tinggi, bisa disemprot (mist) ringan pada daun di pagi/sore hari."],
      ["Pemupukan Rutin", "Berikan pupuk cair atau slow release setiap 2–4 minggu sekali agar warna daun tetap cerah dan pertumbuhan optimal."],
      ["Perawatan Daun", "Bersihkan daun dari debu agar tetap mengkilap dan fotosintesis maksimal. Potong daun yang menguning agar tanaman tetap sehat."],
      ["Cegah Hama &amp; Penyakit", "Perhatikan kutu putih, jamur, atau busuk akar. Jika muncul, segera bersihkan dan gunakan pestisida ringan atau fungisida."],
      ["Ganti Pot (Repotting)", "Lakukan setiap 6–12 bulan sekali jika akar sudah padat, agar tanaman terus berkembang dengan baik."],
    ].map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join(""),
  },
  {
    slug: "filosofi-aglaonema",
    title: "Filosofi Aglaonema",
    category: "filosofi",
    layout: "values" as const,
    isFeatured: false,
    sortOrder: 2,
    content: [
      "<p><strong>Aglaomystic</strong><br><em>The Art of Rare Aglaonema</em></p>",
      "<blockquote><p>\"Lebih dari sekadar tanaman, Aglaonema adalah simbol keindahan, ketahanan, dan keseimbangan.\"</p></blockquote>",
      "<h3>Keindahan</h3><p>Daunnya yang memesona mengajarkan kita untuk selalu menemukan keindahan dalam kesederhanaan.</p>",
      "<h3>Ketahanan</h3><p>Mampu bertahan di berbagai kondisi, mengajarkan kita untuk tetap kuat meski dalam keadaan sulit.</p>",
      "<h3>Keseimbangan</h3><p>Harmoni warna dan bentuknya mengingatkan kita untuk menjaga keseimbangan dalam hidup.</p>",
      "<p>Karena setiap helai daunnya, menyimpan makna tentang kehidupan.</p>",
    ].join(""),
  },
  {
    slug: "tips-aglaonema-sehat-bebas-hama",
    title: "Tips Ampuh Biar Aglaonema Selalu Sehat & Bebas Hama",
    category: "hama-dan-penyakit",
    layout: "steps" as const,
    isFeatured: false,
    sortOrder: 3,
    content: [
      ["Periksa Rutin", "Cek daun &amp; batang, deteksi hama sejak dini."],
      ["Siram Secukupnya", "Hindari kelembapan berlebih."],
      ["Cahaya yang Tepat", "Terang tapi tidak kena matahari langsung."],
      ["Pestisida Alami", "Gunakan neem oil / bawang putih."],
      ["Daun Harus Bersih", "Lap daun agar bebas debu &amp; telur hama."],
      ["Karantina Tanaman Baru", "Pisahkan sebelum digabung."],
    ].map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join(""),
  },
];

async function main() {
  const db = drizzle({ client: new Pool({ connectionString: process.env.DATABASE_URL }), schema: s });
  for (const c of categories) await db.insert(s.articleCategories).values(c).onConflictDoNothing();
  const cats = await db.select().from(s.articleCategories);

  // Artikel contoh lama tidak relevan lagi setelah konten asli tersedia.
  await db.delete(s.articles).where(and(eq(s.articles.slug, "contoh-panduan-perawatan"), eq(s.articles.isSeed, true)));

  for (const a of articles) {
    const { category, ...rest } = a;
    const r = await db.insert(s.articles).values({
      ...rest,
      categoryId: cats.find((c) => c.slug === category)!.id,
      status: "published",
      publishedAt: new Date(),
    }).onConflictDoNothing().returning({ id: s.articles.id });
    console.log(r.length ? `+ ${a.slug}` : `= ${a.slug} (sudah ada, dilewati)`);
  }
  process.exit(0);
}
main();
