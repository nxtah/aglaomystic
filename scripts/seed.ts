// Data contoh (is_seed = true). Bukan inventori/artikel asli. Hapus lewat CMS atau:
//   DELETE FROM products WHERE is_seed; DELETE FROM articles WHERE is_seed;
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as s from "../lib/db/schema";

const db = drizzle({ client: new Pool({ connectionString: process.env.DATABASE_URL }), schema: s });

const cats = [
  { slug: "aglaonema", name: "Aglaonema", description: "Daun berwarna, cocok untuk ruang dengan cahaya terbatas." },
  { slug: "monstera", name: "Monstera", description: "Daun lebar dengan karakter tropis." },
  { slug: "philodendron", name: "Philodendron", description: "Mudah dirawat, tumbuh merambat atau tegak." },
  { slug: "calathea", name: "Calathea", description: "Pola daun halus, menyukai kelembapan." },
];
const prods = [
  { slug: "contoh-aglaonema", name: "Contoh Aglaonema", cat: "aglaonema", price: 150000, availability: "available" as const, care: ["Cahaya: terang tidak langsung (contoh)", "Siram: saat media atas mulai kering (contoh)"] },
  { slug: "contoh-monstera", name: "Contoh Monstera", cat: "monstera", price: 275000, availability: "available" as const, care: ["Cahaya: terang tidak langsung (contoh)"] },
  { slug: "contoh-philodendron", name: "Contoh Philodendron", cat: "philodendron", price: null, availability: "available" as const, care: [] },
  { slug: "contoh-calathea", name: "Contoh Calathea", cat: "calathea", price: 95000, availability: "out_of_stock" as const, care: [] },
];

async function main() {
  for (const [i, c] of cats.entries())
    await db.insert(s.categories).values({ ...c, sortOrder: i, status: "published" }).onConflictDoNothing();
  const all = await db.select().from(s.categories);
  for (const p of prods) {
    await db.insert(s.products).values({
      slug: p.slug, name: p.name, categoryId: all.find((c) => c.slug === p.cat)!.id,
      shortDescription: "Contoh produk untuk tampilan katalog.",
      description: "Deskripsi contoh. Isi asli ditulis admin melalui CMS.",
      sellingPrice: p.price, careNotes: p.care, availability: p.availability, status: "published", isSeed: true,
    }).onConflictDoNothing();
  }
  await db.insert(s.articles).values({
    slug: "contoh-panduan-perawatan", title: "Contoh Panduan Perawatan",
    excerpt: "Artikel contoh untuk tampilan. Konten perawatan asli perlu disusun dan disetujui admin.",
    content: "Ini artikel contoh. Tidak berisi instruksi perawatan.\n\nKonten asli (penyiraman, cahaya, media tanam) akan ditulis dan ditinjau melalui CMS.",
    status: "published", publishedAt: new Date("2026-01-05"), isSeed: true,
  }).onConflictDoNothing();
  console.log("seed selesai");
  process.exit(0);
}
main();
