export const STATUS_LABEL = { new: "Baru", contacted: "Dihubungi", follow_up: "Tindak lanjut", converted: "Menjadi pelanggan", closed: "Ditutup", spam: "Spam" } as const;
export const TYPE_LABEL = { product: "Produk", consultation: "Konsultasi", service: "Layanan offline", general: "Umum" } as const;
export const SOURCES = { whatsapp: "WhatsApp", instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", marketplace: "Marketplace", offline: "Datang langsung", referral: "Rekomendasi teman", other: "Lainnya" } as const;

/** Lead yang dicatat admin memakai source_path "manual:<asal>"; selain itu halaman asal formulir situs. */
export function sourceLabel(path: string | null) {
  if (!path) return null;
  if (!path.startsWith("manual:")) return `Situs, ${path}`;
  return `${SOURCES[path.slice(7) as keyof typeof SOURCES] ?? "Lainnya"}, dicatat admin`;
}
export const statusTone = (s: string) => (s === "new" ? "warning" : s === "converted" ? "success" : s === "spam" ? "error" : s === "closed" ? "muted" : "neutral") as "warning" | "success" | "error" | "muted" | "neutral";
