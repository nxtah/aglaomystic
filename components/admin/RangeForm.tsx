export function RangeForm({ action, start, end }: { action: string; start: string; end: string }) {
  const ctl = "ml-2 rounded-lg border border-line bg-white px-3 py-2 text-sm";
  return (
    <form action={action} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="text-sm text-muted">Dari<input type="date" name="dari" defaultValue={start} className={ctl} /></label>
      <label className="text-sm text-muted">Sampai<input type="date" name="sampai" defaultValue={end} className={ctl} /></label>
      <button className="min-h-11 rounded-full border border-forest px-5 text-sm text-forest hover:bg-soft-sage">Terapkan</button>
    </form>
  );
}
