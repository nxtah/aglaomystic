"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { addExpense, addExpenseCategory, addIncome, type FinState } from "./actions";

function useForm(fn: (s: FinState, fd: FormData) => Promise<FinState>) {
  const [state, action, pending] = useActionState<FinState, FormData>(fn, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) { const d = ref.current?.closest("dialog"); if (d) d.close(); else ref.current?.reset(); } }, [state]);
  return { state, action, pending, ref, fe: state.fieldErrors ?? {} };
}

function Status({ state }: { state: FinState }) {
  if (state.ok) return <span role="status" className="text-sm text-success">{state.ok}</span>;
  if (state.error) return <span role="alert" className="text-sm text-error">{state.error}</span>;
  return null;
}

export function ExpenseForm({ categories, today, initial: i }: { categories: { id: number; name: string }[]; today: string; initial?: { id: number; expenseDate: string; categoryId: number; description: string; amount: number; isFixedCost: boolean } }) {
  const { state, action, pending, ref, fe } = useForm(addExpense.bind(null, i?.id ?? null));
  if (categories.length === 0) return <p className="text-sm text-muted">Tambahkan kategori pengeluaran dulu.</p>;
  return (
    <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
      <Input label="Tanggal" name="expenseDate" type="date" defaultValue={i?.expenseDate ?? today} required error={fe.expenseDate} />
      <Select label="Kategori" name="categoryId" defaultValue={i?.categoryId ?? ""} required error={fe.categoryId}><option value="">Pilih</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
      <Input label="Keterangan" name="description" defaultValue={i?.description} required error={fe.description} />
      <Input label="Nominal (Rp)" name="amount" defaultValue={i?.amount} type="number" min={1} inputMode="numeric" required error={fe.amount} />
      <label className="flex items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" name="isFixedCost" defaultChecked={i?.isFixedCost} className="size-4" />Biaya tetap (rutin)</label>
      <div className="flex items-center gap-3 sm:col-span-2"><Button icon="plus" type="submit" loading={pending}>{i ? "Simpan perubahan" : "Catat pengeluaran"}</Button><Status state={state} /></div>
    </form>
  );
}

export function IncomeForm({ today, initial: i }: { today: string; initial?: { id: number; incomeDate: string; description: string; amount: number; source: string | null; inquiryId: number | null } }) {
  const { state, action, pending, ref, fe } = useForm(addIncome.bind(null, i?.id ?? null));
  return (
    <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
      <Input label="Tanggal" name="incomeDate" type="date" defaultValue={i?.incomeDate ?? today} required error={fe.incomeDate} />
      <Input label="Nominal (Rp)" name="amount" defaultValue={i?.amount} type="number" min={1} inputMode="numeric" required error={fe.amount} />
      <Input label="Keterangan" name="description" defaultValue={i?.description} required error={fe.description} />
      <Input label="Sumber (opsional)" name="source" defaultValue={i?.source ?? ""} hint="Mis. penjualan offline, jasa" error={fe.source} />
      <Input label="No. lead terkait (opsional)" name="inquiryId" defaultValue={i?.inquiryId ?? ""} type="number" min={1} hint="Isi hanya jika transaksi benar-benar terjadi" error={fe.inquiryId} />
      <div className="flex items-center gap-3 sm:col-span-2"><Button icon="plus" type="submit" loading={pending}>{i ? "Simpan perubahan" : "Catat pemasukan"}</Button><Status state={state} /></div>
    </form>
  );
}

export function CategoryForm() {
  const { state, action, pending, ref, fe } = useForm(addExpenseCategory);
  return (
    <form ref={ref} action={action} className="flex flex-wrap items-end gap-3">
      <div className="min-w-48 flex-1"><Input label="Kategori baru" name="name" required error={fe.name} /></div>
      <Button icon="plus" type="submit" variant="secondary" loading={pending}>Tambah</Button><Status state={state} />
    </form>
  );
}
