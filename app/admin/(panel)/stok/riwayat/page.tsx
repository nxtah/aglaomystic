import { Icon } from "@/components/ui/Icon";
import { and, count, eq, gte, lt } from "drizzle-orm";
import { MovementTable } from "@/components/admin/MovementTable";
import { Pagination } from "@/components/admin/Pagination";
import { SubNav } from "@/components/admin/SubNav";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { stockMovements as m } from "@/lib/db/schema";
import { parseRange } from "@/lib/finance";
import { listMovements } from "@/lib/queries/stock";
import { MOVE_LABEL, type MoveType } from "@/lib/stock";
import { stokNav } from "../nav";

export const metadata = { title: "Riwayat stok | Admin" };
const SIZE = 40;

export default async function Riwayat({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { start, end } = parseRange(sp.dari, sp.sampai, new Date());
  const type = (Object.keys(MOVE_LABEL) as MoveType[]).find((t) => t === sp.jenis);
  const page = Math.max(1, Number(sp.page) || 1);
  const where = and(gte(m.createdAt, new Date(`${start}T00:00:00+07:00`)), lt(m.createdAt, new Date(Date.parse(`${end}T00:00:00+07:00`) + 86_400_000)), type ? eq(m.type, type) : undefined);
  const [rows, [{ n }]] = await Promise.all([listMovements(where, SIZE, (page - 1) * SIZE), db.select({ n: count() }).from(m).where(where)]);
  const ctl = "min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage";
  return (
    <>
      <h1>Riwayat mutasi</h1>
      <SubNav label="Stok" items={stokNav} />
      <form className="mb-5 flex flex-wrap gap-2">
        <input type="date" name="dari" aria-label="Dari tanggal" defaultValue={start} className={ctl} /><input type="date" name="sampai" aria-label="Sampai tanggal" defaultValue={end} className={ctl} />
        <select name="jenis" aria-label="Jenis mutasi" defaultValue={type ?? ""} className={ctl}><option value="">Semua jenis</option>{Object.entries(MOVE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <button className="inline-flex items-center gap-2 min-h-11 rounded-full px-5 text-sm font-semibold ring-1 ring-deep-forest/25 hover:bg-soft-sage"><Icon name="filter" />Terapkan</button>
      </form>
      <MovementTable rows={rows} />
      <Pagination page={page} pages={Math.max(1, Math.ceil(n / SIZE))} href={(p) => `/admin/stok/riwayat?${new URLSearchParams({ dari: start, sampai: end, ...(type ? { jenis: type } : {}), page: String(p) })}`} />
    </>
  );
}
