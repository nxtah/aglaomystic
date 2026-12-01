"use server";

import { createHash } from "node:crypto";
import { and, desc, eq, gte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { aiStatus, askAI } from "@/lib/ai/openrouter";
import { GOALS, PLATFORMS, SEGMENTS, TONES, type Goal, type Platform, type Segment, type Tone } from "@/lib/ai/options";
import { buildMessages, parseCaptions, templateCaptions } from "@/lib/ai/prompt";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { aiCaptions, categories, products } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";

const keyOf = <T extends object>(o: T) => z.enum(Object.keys(o) as [string, ...string[]]);
const schema = z.object({
  platforms: z.array(keyOf(PLATFORMS)).min(1, "Pilih minimal satu media").max(3, "Maksimal 3 media sekali buat"),
  segment: keyOf(SEGMENTS), goal: keyOf(GOALS), tone: keyOf(TONES), emoji: z.boolean(), notes: z.string().trim().max(300), productId: z.number().int().positive().nullable(), fresh: z.boolean(),
});
export type CaptionResult = { error?: string; id?: number; captions?: Record<string, string>; source?: "ai" | "cache" | "template"; message?: string; wait?: number; used?: number };
const AVAIL = { available: "tersedia", out_of_stock: "stok habis", preorder: "pre-order" } as const;

export async function generateCaption(input: z.input<typeof schema>): Promise<CaptionResult> {
  await requireAdmin();
  const p = schema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const { fresh, productId, ...o } = p.data;
  let product = null;
  if (productId) {
    // Hanya data yang memang tampil di situs. Harga modal dan jumlah stok tidak dikirim ke AI.
    const [r] = await db.select({ name: products.name, category: categories.name, desc: products.shortDescription, price: products.sellingPrice, availability: products.availability, care: products.careNotes }).from(products).leftJoin(categories, eq(categories.id, products.categoryId)).where(eq(products.id, productId));
    if (!r) return { error: "Produk tidak ditemukan." };
    product = { ...r, price: r.price == null ? null : formatIDR(r.price), availability: AVAIL[r.availability], care: r.care ?? [] };
  }
  // Nomor telepon dan email pada catatan dibuang sebelum keluar dari server.
  const notes = o.notes.replace(/\S+@\S+\.\S+/g, "").replace(/\+?\d[\d\s-]{8,}\d/g, "").trim();
  const req = { ...o, notes, platforms: [...o.platforms].sort() as Platform[], segment: o.segment as Segment, goal: o.goal as Goal, tone: o.tone as Tone, product };
  const inputHash = createHash("sha256").update(JSON.stringify(req)).digest("hex");
  if (!fresh) {
    const [hit] = await db.select().from(aiCaptions).where(and(eq(aiCaptions.inputHash, inputHash), gte(aiCaptions.createdAt, new Date(Date.now() - 7 * 86_400_000)))).orderBy(desc(aiCaptions.id)).limit(1);
    if (hit) return { id: hit.id, captions: hit.result, source: "cache", message: "Diambil dari riwayat, tidak memakai kuota AI." };
  }
  const r = await askAI(buildMessages(req), 100 + req.platforms.length * 220, (t) => parseCaptions(t, req.platforms));
  const st = await aiStatus();
  if ("error" in r) return { captions: templateCaptions(req), source: "template", message: `${r.error} Ini versi template, silakan sunting.`, wait: st.wait, used: st.used };
  const captions = { ...templateCaptions(req), ...r.data };
  const [row] = await db.insert(aiCaptions).values({ inputHash, segment: o.segment, goal: o.goal, productId, result: captions, model: r.model }).returning({ id: aiCaptions.id });
  revalidatePath("/admin/caption");
  return { id: row.id, captions, source: "ai", wait: st.wait, used: st.used };
}

export async function saveCaption(id: number, result: Record<string, string>) {
  await requireAdmin();
  const p = z.record(z.string().max(40), z.string().max(3000)).safeParse(result);
  if (!p.success) return;
  await db.update(aiCaptions).set({ result: p.data }).where(eq(aiCaptions.id, id));
  revalidatePath("/admin/caption");
}
export async function toggleFavorite(id: number, favorite: boolean) {
  await requireAdmin();
  await db.update(aiCaptions).set({ favorite }).where(eq(aiCaptions.id, id));
  revalidatePath("/admin/caption");
}
export async function deleteCaption(id: number) {
  await requireAdmin();
  await db.delete(aiCaptions).where(eq(aiCaptions.id, id));
  revalidatePath("/admin/caption");
}
