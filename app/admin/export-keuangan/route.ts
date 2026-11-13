import { and, asc, eq, gte, lte } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { csvRow } from "@/lib/csv";
import { db } from "@/lib/db";
import { expenseCategories, expenses, incomeEntries } from "@/lib/db/schema";
import { parseRange, summarize } from "@/lib/finance";

export async function GET(req: Request) {
  await requireAdmin();
  const sp = new URL(req.url).searchParams;
  const { start, end } = parseRange(sp.get("dari") ?? undefined, sp.get("sampai") ?? undefined, new Date());
  const [inc, exp] = await Promise.all([
    db.select().from(incomeEntries).where(and(gte(incomeEntries.incomeDate, start), lte(incomeEntries.incomeDate, end))).orderBy(asc(incomeEntries.incomeDate)),
    db.select({ e: expenses, cat: expenseCategories.name }).from(expenses).innerJoin(expenseCategories, eq(expenseCategories.id, expenses.categoryId)).where(and(gte(expenses.expenseDate, start), lte(expenses.expenseDate, end))).orderBy(asc(expenses.expenseDate)),
  ]);
  const s = summarize(inc, exp.map((r) => r.e));
  const lines = [
    csvRow(["Jenis", "Tanggal", "Keterangan", "Kategori/Sumber", "Biaya tetap", "Lead", "Nominal (IDR)"]),
    ...inc.map((r) => csvRow(["Pemasukan", r.incomeDate, r.description, r.source, "", r.inquiryId, r.amount])),
    ...exp.map(({ e, cat }) => csvRow(["Pengeluaran", e.expenseDate, e.description, cat, e.isFixedCost ? "ya" : "tidak", "", -e.amount])),
    "",
    csvRow(["Periode", `${start} s.d. ${end}`]),
    csvRow(["Total pemasukan", s.totalIncome]),
    csvRow(["Total pengeluaran", s.totalExpenses]),
    csvRow(["Arus kas bersih", s.netCashflow]),
  ];
  return new Response("﻿" + lines.join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="keuangan-${start}-${end}.csv"`, "Cache-Control": "no-store" } });
}
