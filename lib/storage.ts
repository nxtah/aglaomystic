import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { isArticlePdf, MAX_ARTICLE_PDF_BYTES } from "./article-pdf";

// Penyimpanan lokal (development / VPS dengan disk persisten). Untuk hosting serverless
// ganti implementasi ini dengan S3/R2 tanpa mengubah pemanggil.
export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function detectExt(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
}

/** Validasi berdasarkan isi file (bukan nama/MIME dari klien). Mengembalikan URL publik. */
export async function saveImage(file: File, folder: "products" | "articles"): Promise<{ url: string } | { error: string }> {
  if (file.size === 0) return { error: "File kosong" };
  if (file.size > MAX_IMAGE_BYTES) return { error: `${file.name}: maksimal 5 MB` };
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectExt(buf);
  if (!ext) return { error: `${file.name}: hanya JPG, PNG, atau WebP` };
  const name = `${randomUUID()}.${ext}`;
  await mkdir(path.join(UPLOAD_ROOT, folder), { recursive: true });
  await writeFile(path.join(UPLOAD_ROOT, folder, name), buf);
  return { url: `/uploads/${folder}/${name}` };
}

export async function deleteImageFile(url: string) {
  const m = /^\/uploads\/(products|articles)\/([0-9a-f-]+\.(?:jpg|png|webp))$/.exec(url);
  if (!m) return;
  await unlink(path.join(UPLOAD_ROOT, m[1], m[2])).catch(() => {});
}

const pdfRoot = path.join(UPLOAD_ROOT, "article-pdfs");
const pdfName = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.pdf$/;

export async function saveArticlePdf(file: File): Promise<{ filename: string } | { error: string }> {
  if (file.size > MAX_ARTICLE_PDF_BYTES) return { error: "Ukuran PDF maksimal 5 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isArticlePdf(bytes)) return { error: "Pilih file PDF yang valid." };
  const filename = `${randomUUID()}.pdf`;
  await mkdir(pdfRoot, { recursive: true });
  await writeFile(path.join(pdfRoot, filename), bytes, { flag: "wx" });
  return { filename };
}

export async function readArticlePdf(filename: string) {
  if (!pdfName.test(filename)) return null;
  return readFile(path.join(pdfRoot, filename));
}

export async function deleteArticlePdf(filename: string) {
  if (pdfName.test(filename)) await unlink(path.join(pdfRoot, filename)).catch(() => {});
}
