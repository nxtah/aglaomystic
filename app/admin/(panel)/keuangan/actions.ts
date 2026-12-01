"use server";

import { and, count, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { expenseCategories, expenses, incomeEntries, inquiries } from "@/lib/db/schema";

export type FinState = { ok?: string; error?: string; fieldErrors?: Record<string, string> };
const amount = z.coerce.number({ error: "Isi nominal" }).int("Bilangan bulat").positive("Harus lebih dari 0").max(2_000_000_000);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid");
const errs = (e: z.ZodError) => ({ error: "Periksa isian.", fieldErrors: Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message])) });

const expenseSchema = z.object({ categoryId: z.coerce.number().int().positive("Pilih kategori"), description: z.string().trim().min(2, "Isi keterangan").max(300), amount, expenseDate: day, isFixedCost: z.preprocess((v) => v === "on", z.boolean()) });
export async function addExpense(id: number | null, _: FinState, fd: FormData): Promise<FinState> {
  await requireAdmin();
  const p = expenseSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return errs(p.error);
  if (id) await db.update(expenses).set(p.data).where(eq(expenses.id, id));
  else await db.insert(expenses).values(p.data);
  revalidatePath("/admin/keuangan");
  return { ok: id ? "Perubahan disimpan" : "Pengeluaran dicatat" };
}

const incomeSchema = z.object({ description: z.string().trim().min(2, "Isi keterangan").max(300), source: z.string().trim().max(100).optional(), amount, incomeDate: day, inquiryId: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().positive().optional()) });
export async function addIncome(id: number | null, _: FinState, fd: FormData): Promise<FinState> {
  await requireAdmin();
  const p = incomeSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return errs(p.error);
  if (p.data.inquiryId) {
    const [i] = await db.select({ id: inquiries.id }).from(inquiries).where(eq(inquiries.id, p.data.inquiryId));
    if (!i) return { fieldErrors: { inquiryId: "Lead tidak ditemukan" } };
  }
  const values = { ...p.data, inquiryId: p.data.inquiryId ?? null, source: p.data.source || null };
  if (id) await db.update(incomeEntries).set(values).where(and(eq(incomeEntries.id, id), isNull(incomeEntries.saleId)));
  else await db.insert(incomeEntries).values(values);
  revalidatePath("/admin/keuangan");
  return { ok: id ? "Perubahan disimpan" : "Pemasukan dicatat" };
}

export async function addExpenseCategory(_: FinState, fd: FormData): Promise<FinState> {
  await requireAdmin();
  const p = z.object({ name: z.string().trim().min(2, "Minimal 2 karakter").max(60) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return errs(p.error);
  const r = await db.insert(expenseCategories).values(p.data).onConflictDoNothing().returning();
  if (!r.length) return { fieldErrors: { name: "Kategori sudah ada" } };
  revalidatePath("/admin/keuangan");
  return { ok: "Kategori ditambahkan" };
}

export async function deleteExpense(id: number) { await requireAdmin(); await db.delete(expenses).where(eq(expenses.id, id)); revalidatePath("/admin/keuangan"); }
export async function deleteIncome(id: number) { await requireAdmin(); await db.delete(incomeEntries).where(and(eq(incomeEntries.id, id), isNull(incomeEntries.saleId))); revalidatePath("/admin/keuangan"); }
export async function deleteExpenseCategory(id: number) {
  await requireAdmin();
  const [{ n }] = await db.select({ n: count() }).from(expenses).where(eq(expenses.categoryId, id));
  if (n === 0) await db.delete(expenseCategories).where(eq(expenseCategories.id, id));
  revalidatePath("/admin/keuangan");
}
