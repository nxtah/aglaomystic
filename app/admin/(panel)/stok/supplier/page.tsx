import { DeleteButton } from "@/components/admin/DeleteButton";
import { SubNav } from "@/components/admin/SubNav";
import { requireAdmin } from "@/lib/auth";
import { listSuppliers } from "@/lib/queries/stock";
import { deleteSupplier } from "../actions";
import { SupplierForm } from "../Forms";
import { stokNav } from "../nav";

export const metadata = { title: "Supplier | Admin" };

export default async function Suppliers() {
  await requireAdmin();
  const rows = await listSuppliers();
  return (
    <>
      <h1>Supplier</h1>
      <SubNav label="Stok" items={stokNav} />
      <section className="max-w-2xl rounded-xl border border-line bg-white p-5"><h2 className="mb-4 text-2xl">Supplier baru</h2><SupplierForm /></section>
      <ul className="mt-6 max-w-2xl space-y-3">
        {rows.map((s) => (
          <li key={s.id} className="rounded-[1.5rem] bg-white/80 p-4 ring-1 ring-deep-forest/[0.07]">
            <details><summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3"><span className="font-semibold text-deep-forest">{s.name}</span><span className="text-sm text-muted">{s.phone ?? "Tanpa telepon"}</span></summary>
              <div className="pt-4"><SupplierForm initial={s} /><form action={deleteSupplier.bind(null, s.id)} className="mt-4"><DeleteButton title={`Hapus ${s.name}?`} description="Riwayat stok tetap ada, tanpa nama supplier." /></form></div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
