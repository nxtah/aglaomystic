/** Pilihan caption. Dipakai form (klien) dan prompt (server), jadi tanpa rahasia. */
export const PLATFORMS = {
  wa_chat: { label: "WA chat pribadi", rule: "pesan pribadi 30-60 kata, sapa {nama}, tanpa hashtag, satu pertanyaan penutup", max: 700 },
  wa_broadcast: { label: "WA broadcast", rule: "40-70 kata, sapa {nama}, baris pendek, *tebal* gaya WhatsApp untuk satu poin, tanpa hashtag", max: 900 },
  wa_status: { label: "WA status", rule: "maks 25 kata, satu ide, tanpa hashtag", max: 300 },
  ig_feed: { label: "IG feed", rule: "hook di baris pertama, 50-90 kata, 5-8 hashtag relevan di akhir", max: 2200 },
  ig_story: { label: "IG story", rule: "maks 20 kata, ajak balas/vote", max: 250 },
  ig_reels: { label: "IG reels", rule: "hook singkat, 20-40 kata, 4-6 hashtag", max: 1000 },
  tiktok: { label: "TikTok", rule: "gaya santai, hook kuat, 15-35 kata, 4-6 hashtag", max: 1000 },
  facebook: { label: "Facebook", rule: "bercerita, 50-80 kata, maks 3 hashtag", max: 1500 },
} as const;
export type Platform = keyof typeof PLATFORMS;

export const SEGMENTS = {
  baru: { label: "Lead baru", hint: "Baru pertama menghubungi", rule: "belum kenal toko; bangun percaya, jangan memaksa" },
  dihubungi: { label: "Sudah dihubungi", hint: "Belum memberi keputusan", rule: "ingatkan lembut, beri satu alasan baru, mudahkan membalas" },
  followup: { label: "Tindak lanjut / ragu", hint: "Tertarik tapi menunda", rule: "jawab keraguan soal perawatan, pilihan, atau harga; tanpa tekanan palsu" },
  pelanggan: { label: "Pelanggan lama", hint: "Pernah membeli", rule: "terima kasih, tanya kabar tanaman, tawarkan pelengkap koleksi" },
  dingin: { label: "Lead dingin", hint: "Lama tidak aktif", rule: "sapa ulang hangat dan singkat, beri jalan mudah untuk mulai lagi" },
  konsultasi: { label: "Pencari konsultasi", hint: "Butuh saran perawatan", rule: "edukatif dulu, tanya kondisi ruangan/cahaya, baru tawarkan bantuan" },
  layanan: { label: "Layanan offline", hint: "Area Jabodetabek", rule: "fokus kemudahan layanan di lokasi; jangan janji jadwal atau tarif" },
  pemula: { label: "Pemula", hint: "Baru mulai punya tanaman", rule: "bahasa sederhana, tekankan kemudahan belajar, tanpa istilah teknis" },
  kolektor: { label: "Kolektor", hint: "Cari jenis khusus", rule: "bahas corak, karakter daun, dan detail; hormati pengetahuannya" },
  hadiah: { label: "Pembeli hadiah", hint: "Untuk orang lain", rule: "tekankan kesan, makna, dan kepraktisan memberi" },
  kantor: { label: "Kantor / dekorasi", hint: "Untuk ruang kerja", rule: "profesional; tekankan suasana ruang dan perawatan praktis" },
  reseller: { label: "Reseller", hint: "Beli untuk dijual lagi", rule: "langsung ke inti, ajak diskusi jumlah dan syarat; jangan sebut angka diskon" },
} as const;
export type Segment = keyof typeof SEGMENTS;

export const GOALS = { jual: "Menawarkan produk", restock: "Info stok datang", edukasi: "Edukasi perawatan", promo: "Promo", followup: "Follow up", ulasan: "Minta ulasan", sapa: "Menyapa / menjaga hubungan" } as const;
export type Goal = keyof typeof GOALS;
export const TONES = { hangat: "Hangat", santai: "Santai", premium: "Premium", lucu: "Humor ringan", profesional: "Profesional" } as const;
export type Tone = keyof typeof TONES;

/** Segmen otomatis dari data lead: jenis permintaan menentukan bila masih baru, selebihnya status. */
export function segmentOf(status: string, type: string): Segment {
  if (status === "converted") return "pelanggan";
  if (status === "closed" || status === "spam") return "dingin";
  if (type === "consultation") return "konsultasi";
  if (type === "service") return "layanan";
  return status === "follow_up" ? "followup" : status === "contacted" ? "dihubungi" : "baru";
}
