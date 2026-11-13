/** Arus kas bersih = total pemasukan tercatat - total pengeluaran tercatat. */
export function summarize(income: { amount: number }[], expenses: { amount: number }[]) {
  const totalIncome = income.reduce((s, r) => s + r.amount, 0);
  const totalExpenses = expenses.reduce((s, r) => s + r.amount, 0);
  return { totalIncome, totalExpenses, netCashflow: totalIncome - totalExpenses };
}

/** Rentang tanggal dari query string (YYYY-MM-DD), default 30 hari terakhir zona Asia/Jakarta. */
export function parseRange(dari?: string, sampai?: string, today = new Date()) {
  const ok = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
  const fmt = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const end = ok(sampai) ? sampai! : fmt(today);
  const startDefault = new Date(Date.parse(`${end}T00:00:00Z`) - 29 * 86_400_000).toISOString().slice(0, 10);
  let start = ok(dari) ? dari! : startDefault;
  if (start > end) start = end;
  return { start, end };
}
