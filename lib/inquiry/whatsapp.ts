const LABEL = { product: "Produk", consultation: "Konsultasi", service: "Layanan offline", general: "Umum" } as const;

export function buildWhatsAppUrl(
  businessNumber: string | undefined,
  d: { inquiryId: number; name: string; type: keyof typeof LABEL; productName?: string; message?: string },
): string | null {
  const num = businessNumber?.replace(/\D/g, "");
  if (!num) return null;
  const lines = [
    `Halo Aglaomystic, saya ${d.name}.`,
    `Jenis: ${LABEL[d.type]}`,
    d.productName ? `Produk: ${d.productName}` : null,
    d.message ? `Pesan: ${d.message}` : null,
    `Ref: #${d.inquiryId}`,
  ].filter(Boolean);
  return `https://wa.me/${num}?text=${encodeURIComponent(lines.join("\n"))}`;
}
