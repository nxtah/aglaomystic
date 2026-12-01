"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, suppliers } from "@/lib/db/schema";
import { lockProducts, moveStock, StockError, MOVE_LABEL } from "@/lib/stock";

export type StokState = { ok?: string; error?: string };
const opt = <T extends z.ZodTypeAny>(s: T) => z.preprocess((v) => (v === "" || v == null ? null : v), s.nullable());
const qty = z.coerce.number().int("Jumlah harus bulat").min(1, "Jumlah minimal 1").max(100_000);
const first = (e: z.ZodError) => e.issues[0]?.message ?? "Periksa isian.";

const moveSchema = z.object({
  type: z.enum(["purchase", "propagation", "return", "dead", "adjustment"]),
  direction: z.enum(["in", "out"]).default("in"),
  quantity: qty,
  unitCost: opt(z.coerce.number().int().min(0).max(2_000_000_000)),
  supplierId: opt(z.coerce.number().int().positive()),
  note: z.string().trim().max(300).optional(),
});

export async function addMovement(productId: number, _: StokState, fd: FormData): Promise<StokState> {
  const admin = await requireAdmin();
  const p = moveSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: first(p.error) };
  const d = p.data;
  if (d.type === "adjustment" && !d.note) return { error: "Isi alasan koreksi di catatan." };
  const out = d.type === "dead" || (d.type === "adjustment" && d.direction === "out");
  const buy = d.type === "purchase";
  try {
    await db.transaction((tx) => moveStock(tx, { productId, type: d.type, delta: out ? -d.quantity : d.quantity, unitCost: buy ? d.unitCost : null, supplierId: buy ? d.supplierId : null, note: d.note, adminId: admin.id }));
  } catch (e) {
    if (e instanceof StockError) return { error: e.message };
    throw e;
  }
  updateTag("catalog");
  revalidatePath("/admin/stok", "layout");
  return { ok: `${MOVE_LABEL[d.type]} dicatat` };
}

const cfgSchema = z.object({ minStock: z.coerce.number().int().min(0).max(100_000), leadTimeDays: z.coerce.number().int().min(0, "Lama kiriman tidak valid").max(365), stockLocation: z.string().trim().max(100).optional(), supplierId: opt(z.coerce.number().int().positive()) });
export async function saveStockConfig(productId: number, _: StokState, fd: FormData): Promise<StokState> {
  await requireAdmin();
  const p = cfgSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: first(p.error) };
  await db.update(products).set({ ...p.data, stockLocation: p.data.stockLocation || null }).where(eq(products.id, productId));
  revalidatePath("/admin/stok", "layout");
  return { ok: "Pengaturan stok disimpan" };
}

/** Opname: hanya baris yang diisi dan berbeda yang dicatat. Ditolak bila stok berubah sejak halaman dibuka. */
export async function saveOpname(_: StokState, fd: FormData): Promise<StokState> {
  const admin = await requireAdmin();
  const note = z.string().trim().max(300).catch("").parse(fd.get("note"));
  const rows: { id: number; count: number; seen: number | null }[] = [];
  for (const [k, v] of fd.entries()) {
    const m = /^c_(\d+)$/.exec(k);
    if (!m || v === "") continue;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n > 100_000) return { error: "Jumlah hitungan harus bilangan bulat 0 atau lebih." };
    const s = String(fd.get(`s_${m[1]}`) ?? "");
    rows.push({ id: Number(m[1]), count: n, seen: s === "" ? null : Number(s) });
  }
  if (!rows.length) return { error: "Isi minimal satu hasil hitung." };
  rows.sort((a, b) => a.id - b.id);
  let changed = 0;
  try {
    await db.transaction(async (tx) => {
      const cur = new Map((await lockProducts(tx, rows.map((r) => r.id))).map((p) => [p.id, p]));
      for (const r of rows) {
        const p = cur.get(r.id);
        if (!p) throw new StockError("Produk tidak ditemukan");
        if (p.stockQuantity !== r.seen) throw new StockError(`Stok ${p.name} berubah saat dihitung. Muat ulang halaman, lalu hitung lagi.`);
        if (p.stockQuantity === r.count) continue;
        await moveStock(tx, { productId: r.id, type: "opname", setTo: r.count, note, adminId: admin.id });
        changed++;
      }
    });
  } catch (e) {
    if (e instanceof StockError) return { error: e.message };
    throw e;
  }
  updateTag("catalog");
  revalidatePath("/admin/stok", "layout");
  return { ok: changed ? `${changed} produk disesuaikan` : "Semua hitungan sudah cocok" };
}

const supSchema = z.object({ name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120), phone: z.string().trim().max(40).optional(), notes: z.string().trim().max(500).optional() });
export async function saveSupplier(id: number | null, _: StokState, fd: FormData): Promise<StokState> {
  await requireAdmin();
  const p = supSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: first(p.error) };
  const v = { name: p.data.name, phone: p.data.phone || null, notes: p.data.notes || null };
  const [dupe] = await db.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.name, v.name));
  if (dupe && dupe.id !== id) return { error: "Nama supplier sudah ada." };
  if (id) await db.update(suppliers).set(v).where(eq(suppliers.id, id));
  else await db.insert(suppliers).values(v);
  revalidatePath("/admin/stok", "layout");
  return { ok: "Supplier disimpan" };
}
export async function deleteSupplier(id: number) {
  await requireAdmin();
  await db.delete(suppliers).where(eq(suppliers.id, id));
  revalidatePath("/admin/stok", "layout");
}
