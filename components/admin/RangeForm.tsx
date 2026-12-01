import { Icon } from "@/components/ui/Icon";
export function RangeForm({ action, start, end }: { action: string; start: string; end: string }) {
  const ctl = "ml-2 min-h-11 rounded-full bg-white px-4 py-2 ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage text-sm";
  return (
    <form action={action} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="text-sm text-muted">Dari<input type="date" name="dari" defaultValue={start} className={ctl} /></label>
      <label className="text-sm text-muted">Sampai<input type="date" name="sampai" defaultValue={end} className={ctl} /></label>
      <button className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest px-5 text-sm text-forest hover:bg-soft-sage"><Icon name="filter" />Terapkan</button>
    </form>
  );
}
