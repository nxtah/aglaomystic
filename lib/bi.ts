/** Perhitungan Business Intelligence. Murni (tanpa DB) supaya bisa diuji. */
export type RestockInput = {
  id: number; name: string; stock: number | null; minStock: number; leadTimeDays: number; cost: number | null;
  sold30: number; sold90: number; /** hari sejak penjualan pertama produk ini; null bila belum pernah terjual */ ageDays: number | null;
};
export type Restock = RestockInput & {
  perDay: number; daysLeft: number | null; reorderPoint: number; suggest: number; estCost: number | null;
  priority: "urgent" | "soon" | "ok"; confidence: "rendah" | "sedang" | "tinggi"; reason: string;
};

/** Laju jual harian: 60% tren 30 hari + 40% rata-rata 90 hari. Produk baru dibagi umur penjualannya (min 14 hari). */
export function velocity(p: Pick<RestockInput, "sold30" | "sold90" | "ageDays">) {
  if (p.sold90 === 0 || p.ageDays == null) return 0;
  const age = Math.max(14, p.ageDays);
  return 0.6 * (p.sold30 / Math.min(30, age)) + 0.4 * (p.sold90 / Math.min(90, age));
}

export function restock(p: RestockInput, coverDays = 30): Restock {
  const perDay = velocity(p);
  const stock = p.stock ?? 0;
  // Titik pesan ulang: kebutuhan selama menunggu kiriman + cadangan 50%, minimal batas stok admin.
  const reorderPoint = Math.max(p.minStock, Math.ceil(perDay * p.leadTimeDays * 1.5));
  const daysLeft = perDay > 0 ? Math.floor(stock / perDay) : null;
  const need = stock <= reorderPoint;
  const target = Math.max(reorderPoint, Math.ceil(perDay * (p.leadTimeDays + coverDays)) + p.minStock);
  // Tidak pernah terjual dalam 90 hari: jangan sarankan membeli, cukup tandai.
  const suggest = need && perDay > 0 ? Math.max(1, target - stock) : 0;
  const priority = suggest === 0 ? "ok" : stock === 0 || (daysLeft != null && daysLeft <= p.leadTimeDays) ? "urgent" : "soon";
  const confidence = p.sold90 >= 10 ? "tinggi" : p.sold90 >= 4 ? "sedang" : "rendah";
  const reason = perDay === 0
    ? "Belum ada penjualan 90 hari terakhir"
    : stock === 0 ? `Habis, padahal terjual ${p.sold90} dalam 90 hari`
    : `Cukup untuk sekitar ${daysLeft} hari, kiriman ${p.leadTimeDays} hari`;
  return { ...p, perDay, daysLeft, reorderPoint, suggest, estCost: p.cost == null ? null : p.cost * suggest, priority, confidence, reason };
}

/** Kelas ABC dari kontribusi omzet: A sampai 80%, B sampai 95%, sisanya C. */
export function abc<T extends { revenue: number }>(rows: T[]): (T & { cls: "A" | "B" | "C" })[] {
  const sorted = [...rows].sort((a, b) => b.revenue - a.revenue);
  const total = sorted.reduce((s, r) => s + r.revenue, 0);
  let before = 0;
  return sorted.map((r) => {
    const share = total ? before / total : 1;
    before += r.revenue;
    return { ...r, cls: share < 0.8 ? "A" : share < 0.95 ? "B" : "C" };
  });
}

/** Perubahan persen; null bila pembanding nol (tidak bermakna). */
export const change = (now: number, prev: number) => (prev === 0 ? null : ((now - prev) / prev) * 100);

/** Diskon transaksi dibagi proporsional ke tiap baris agar omzet per produk = total transaksi. */
export function allocate(gross: number, subtotal: number, discount: number) {
  return subtotal === 0 ? 0 : gross - (discount * gross) / subtotal;
}
