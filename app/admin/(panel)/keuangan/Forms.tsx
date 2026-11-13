"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { addExpense, addExpenseCategory, addIncome, type FinState } from "./actions";

function useForm(fn: (s: FinState, fd: FormData) => Promise<FinState>) {
  const [state, action, pending] = useActionState<FinState, FormData>(fn, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return { state, action, pending, ref, fe: state.fieldErrors ?? {} };
}

function Status({ state }: { state: FinState }) {
  if (state.ok) return <span role="status" className="text-sm text-success">{state.ok}</span>;
  if (state.error) return <span role="alert" className="text-sm text-error">{state.error}</span>;
  return null;
}

export function ExpenseForm({ categories, today }: { categories: { id: number; name: string }[]; today: string }) {
  const { state, action, pending, ref, fe } = useForm(addExpense);
  if (categories.length === 0) return <p className="text-sm text-muted">Tambahkan kategori pengeluaran dulu.</p>;
  return (
    <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
      <Input label="Tanggal" name="expenseDate" type="date" defaultValue={today} required error={fe.expenseDate} />
      <Select label="Kategori" name="categoryId" required error={fe.categoryId}><option value="">Pilih</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
      <Input label="Keterangan" name="description" required error={fe.description} />
      <Input label="Nominal (Rp)" name="amount" type="number" min={1} inputMode="numeric" required error={fe.amount} />
      <label className="flex items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" name="isFixedCost" className="size-4" />Biaya tetap (rutin)</label>
      <div className="flex items-center gap-3 sm:col-span-2"><Button type="submit" loading={pending}>Catat pengeluaran</Button><Status state={state} /></div>
    </form>
  );
}

export function IncomeForm({ today }: { today: string }) {
  const { state, action, pending, ref, fe } = useForm(addIncome);
  return (
    <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
      <Input label="Tanggal" name="incomeDate" type="date" defaultValue={today} required error={fe.incomeDate} />
      <Input label="Nominal (Rp)" name="amount" type="number" min={1} inputMode="numeric" required error={fe.amount} />
      <Input label="Keterangan" name="description" required error={fe.description} />
      <Input label="Sumber (opsional)" name="source" hint="Mis. penjualan offline, jasa" error={fe.source} />
      <Input label="No. lead terkait (opsional)" name="inquiryId" type="number" min={1} hint="Isi hanya jika transaksi benar-benar terjadi" error={fe.inquiryId} />
      <div className="flex items-center gap-3 sm:col-span-2"><Button type="submit" loading={pending}>Catat pemasukan</Button><Status state={state} /></div>
    </form>
  );
}

export function CategoryForm() {
  const { state, action, pending, ref, fe } = useForm(addExpenseCategory);
  return (
    <form ref={ref} action={action} className="flex flex-wrap items-end gap-3">
      <div className="min-w-48 flex-1"><Input label="Kategori baru" name="name" required error={fe.name} /></div>
      <Button type="submit" variant="secondary" loading={pending}>Tambah</Button><Status state={state} />
    </form>
  );
}
