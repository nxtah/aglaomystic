import Link from "next/link";
import { MOVE_LABEL, type MoveType } from "@/lib/stock";

export type MoveRow = { id: number; type: MoveType; delta: number; stockAfter: number; note: string | null; unitCost: number | null; saleId: number | null; createdAt: Date; product?: string; productId: number; admin: string | null; supplier: string | null };

export function MovementTable({ rows }: { rows: MoveRow[] }) {
  if (!rows.length) return <p className="text-sm text-muted">Belum ada mutasi stok.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full min-w-[42rem] text-left text-sm">
        <thead><tr><th className="p-3">Waktu</th>{rows[0].product && <th className="p-3">Produk</th>}<th className="p-3">Jenis</th><th className="p-3 text-right">Ubah</th><th className="p-3 text-right">Sisa</th><th className="p-3">Keterangan</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className="border-t border-line">
            <td className="whitespace-nowrap p-3 text-muted">{r.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}</td>
            {r.product && <td className="p-3"><Link href={`/admin/stok/${r.productId}`} className="font-semibold hover:underline">{r.product}</Link></td>}
            <td className="p-3">{MOVE_LABEL[r.type]}</td>
            <td className={`p-3 text-right font-semibold tabular-nums ${r.delta < 0 ? "text-error" : "text-success"}`}>{r.delta > 0 ? `+${r.delta}` : r.delta}</td>
            <td className="p-3 text-right tabular-nums">{r.stockAfter}</td>
            <td className="p-3 text-muted">{r.saleId && <Link href={`/admin/penjualan/${r.saleId}`} className="underline">Penjualan #{r.saleId}</Link>} {[r.supplier, r.note, r.admin && `oleh ${r.admin}`].filter(Boolean).join(", ")}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
