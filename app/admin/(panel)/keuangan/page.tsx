import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { RangeForm } from "@/components/admin/RangeForm";
import { EditDialog } from "@/components/admin/EditDialog";
import { Icon } from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { expenseCategories, expenses, incomeEntries } from "@/lib/db/schema";
import { parseRange, summarize } from "@/lib/finance";
import { formatIDR } from "@/lib/format";
import { deleteExpense, deleteExpenseCategory, deleteIncome } from "./actions";
import { CategoryForm, ExpenseForm, IncomeForm } from "./Forms";

export const metadata = { title: "Keuangan | Admin" };

export default async function Keuangan({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const { start, end } = parseRange(sp.dari, sp.sampai, new Date());
  const [inc, exp, cats] = await Promise.all([
    db.select().from(incomeEntries).where(and(gte(incomeEntries.incomeDate, start), lte(incomeEntries.incomeDate, end))).orderBy(desc(incomeEntries.incomeDate), desc(incomeEntries.id)),
    db.select({ e: expenses, cat: expenseCategories.name }).from(expenses).innerJoin(expenseCategories, eq(expenseCategories.id, expenses.categoryId))
      .where(and(gte(expenses.expenseDate, start), lte(expenses.expenseDate, end))).orderBy(desc(expenses.expenseDate), desc(expenses.id)),
    db.select({ id: expenseCategories.id, name: expenseCategories.name, used: sql<number>`(select count(*) from expenses x where x.category_id = ${expenseCategories.id})`.mapWith(Number) }).from(expenseCategories).orderBy(expenseCategories.name),
  ]);
  const sum = summarize(inc, exp.map((r) => r.e));
  const byCat = Object.entries(exp.reduce<Record<string, number>>((m, r) => ({ ...m, [r.cat]: (m[r.cat] ?? 0) + r.e.amount }), {})).sort((a, b) => b[1] - a[1]);
  const fixed = exp.filter((r) => r.e.isFixedCost).reduce((s, r) => s + r.e.amount, 0);
  const qs = new URLSearchParams({ dari: start, sampai: end });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Keuangan</h1><a href={`/admin/export-keuangan?${qs}`} className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold text-deep-forest ring-1 ring-inset ring-deep-forest/25 hover:bg-soft-sage"><Icon name="download" />Ekspor CSV</a></div>
      <RangeForm action="/admin/keuangan" start={start} end={end} />
      <p className="mt-2 text-xs text-muted">Periode {start} s.d. {end}. Hanya transaksi yang dicatat manual. Inquiry, klik, dan harga produk tidak dihitung sebagai pemasukan.</p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        <li><Card><p className="text-sm text-muted">Total pemasukan tercatat</p><p className="mt-2 font-serif text-3xl tabular-nums">{formatIDR(sum.totalIncome)}</p><p className="mt-1 text-xs text-muted">{inc.length} transaksi</p></Card></li>
        <li><Card><p className="text-sm text-muted">Total pengeluaran tercatat</p><p className="mt-2 font-serif text-3xl tabular-nums">{formatIDR(sum.totalExpenses)}</p><p className="mt-1 text-xs text-muted">{exp.length} transaksi, {formatIDR(fixed)} biaya tetap</p></Card></li>
        <li><Card><p className="text-sm text-muted">Arus kas bersih</p><p className={`mt-2 font-serif text-3xl tabular-nums ${sum.netCashflow < 0 ? "text-error" : ""}`}>{sum.netCashflow < 0 ? "−" : ""}{formatIDR(Math.abs(sum.netCashflow))}</p><p className="mt-1 text-xs text-muted">Pemasukan dikurangi pengeluaran{sum.netCashflow < 0 ? " (defisit)" : ""}</p></Card></li>
      </ul>

      {byCat.length > 0 && (
        <section className="mt-8 rounded-xl border border-line bg-white p-4">
          <h2 className="text-2xl">Pengeluaran per kategori</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {byCat.map(([name, amt]) => (
              <li key={name}>
                <div className="flex justify-between"><span>{name}</span><span className="tabular-nums">{formatIDR(amt)} ({Math.round((amt / sum.totalExpenses) * 100)}%)</span></div>
                <div className="mt-1 h-2 rounded-full bg-soft-sage" aria-hidden><div className="h-2 rounded-full bg-forest" style={{ width: `${(amt / sum.totalExpenses) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section id="catat-pemasukan" className="rounded-xl border border-line bg-white p-5"><h2 className="mb-4 text-2xl">Catat pemasukan</h2><IncomeForm today={today} /></section>
        <section id="catat-pengeluaran" className="rounded-xl border border-line bg-white p-5"><h2 className="mb-4 text-2xl">Catat pengeluaran</h2><ExpenseForm categories={cats} today={today} /></section>
      </div>

      <Ledger title="Pemasukan" empty="Belum ada pemasukan di periode ini." rows={inc.map((r) => ({ id: r.id, date: r.incomeDate, desc: r.description, meta: [r.source, r.inquiryId ? `Lead #${r.inquiryId}` : null].filter(Boolean).join(", "), amount: r.amount, del: r.saleId ? undefined : deleteIncome.bind(null, r.id), edit: <IncomeForm today={today} initial={r} /> }))} />
      <Ledger title="Pengeluaran" empty="Belum ada pengeluaran di periode ini." rows={exp.map(({ e, cat }) => ({ id: e.id, date: e.expenseDate, desc: e.description, meta: `${cat}${e.isFixedCost ? ", biaya tetap" : ""}`, amount: e.amount, del: deleteExpense.bind(null, e.id), edit: <ExpenseForm categories={cats} today={today} initial={e} /> }))} />

      <section className="mt-10 max-w-2xl rounded-xl border border-line bg-white p-5">
        <h2 className="text-2xl">Kategori pengeluaran</h2>
        <ul className="mt-3 divide-y divide-line text-sm">
          {cats.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2"><span>{c.name} <span className="text-muted">({c.used})</span></span>
              {c.used === 0 ? <form action={deleteExpenseCategory.bind(null, c.id)}><DeleteButton title={`Hapus kategori "${c.name}"?`} description="Kategori belum dipakai." /></form> : <span className="text-xs text-muted">Dipakai</span>}
            </li>
          ))}
        </ul>
        <div className="mt-4"><CategoryForm /></div>
      </section>
    </>
  );
}

function Ledger({ title, empty, rows }: { title: string; empty: string; rows: { id: number; date: string; desc: string; meta: string; amount: number; del?: () => Promise<void>; edit: React.ReactNode }[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl">{title}</h2>
      {rows.length === 0 ? <p className="mt-2 text-sm text-muted">{empty}</p> : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted"><tr><th className="p-3">Tanggal</th><th className="p-3">Keterangan</th><th className="p-3">Detail</th><th className="p-3 text-right">Nominal</th><th className="p-3" /></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="whitespace-nowrap p-3">{r.date}</td><td className="p-3">{r.desc}</td><td className="p-3 text-muted">{r.meta || "–"}</td>
                <td className="p-3 text-right tabular-nums">{formatIDR(r.amount)}</td>
                <td className="p-3 text-right">{r.del ? <div className="flex justify-end gap-2"><EditDialog title="Ubah catatan">{r.edit}</EditDialog><form action={r.del}><DeleteButton compact title="Hapus catatan ini?" description="Catatan dihapus permanen dan total dihitung ulang." /></form></div> : <span className="text-xs text-muted">Otomatis dari penjualan</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
