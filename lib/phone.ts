/** Normalisasi nomor Indonesia ke format 62xxxxxxxxxx. Mengembalikan null jika tidak valid. */
export function normalizeIdPhone(input: string): string | null {
  let d = input.replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(d)) return null;
  d = d.replace(/^\+/, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  if (!d.startsWith("62")) return null;
  return d.length >= 10 && d.length <= 15 ? d : null;
}
