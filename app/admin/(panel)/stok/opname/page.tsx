import { asc, ne } from "drizzle-orm";
import { SubNav } from "@/components/admin/SubNav";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { OpnameForm } from "../Forms";
import { stokNav } from "../nav";

export const metadata = { title: "Stok opname | Admin" };

export default async function Opname() {
  await requireAdmin();
  const rows = await db.select({ id: products.id, name: products.name, sku: products.sku, location: products.stockLocation, stock: products.stockQuantity }).from(products).where(ne(products.status, "archived")).orderBy(asc(products.stockLocation), asc(products.name));
  return (
    <>
      <h1>Stok opname</h1>
      <SubNav label="Stok" items={stokNav} />
      <p className="mb-5 max-w-[60ch] text-sm text-muted">Hitung tanaman di lapangan, lalu isi hasilnya. Produk yang dikosongkan tidak berubah. Selisih tercatat di riwayat.</p>
      {rows.length ? <OpnameForm rows={rows} /> : <EmptyState title="Belum ada produk" />}
    </>
  );
}
