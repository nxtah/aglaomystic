import { productThumbs } from "@/lib/queries/thumbs";
import { Thumb } from "@/components/admin/Thumb";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MovementTable } from "@/components/admin/MovementTable";
import { Stat } from "@/components/admin/Stat";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { products, stockMovements } from "@/lib/db/schema";
import { formatIDR } from "@/lib/format";
import { listMovements, listSuppliers } from "@/lib/queries/stock";
import { ConfigForm, MovementForm } from "../Forms";

export const metadata = { title: "Kelola stok | Admin" };

export default async function StokDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) notFound();
  const [sups, moves, thumbs] = await Promise.all([listSuppliers(), listMovements(eq(stockMovements.productId, id), 50), productThumbs([id])]);
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/admin/stok" className="underline">Stok</Link> / <Link href={`/admin/produk/${p.id}`} className="underline">Ubah produk</Link></nav>
      <div className="mt-3 flex items-center gap-4"><Thumb src={thumbs.get(id)} seed={id} className="h-20 w-16 rounded-3xl" /><h1>{p.name}</h1></div>
      <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <li><Stat dark label="Stok sekarang" value={p.stockQuantity ?? "–"} note={p.stockQuantity == null ? "Belum dilacak" : `Minimum ${p.minStock}`} /></li>
        <li><Stat label="Modal rata-rata" value={p.costPrice == null ? "–" : formatIDR(p.costPrice)} /></li>
        <li><Stat label="Nilai stok" value={p.costPrice == null ? "–" : formatIDR(p.costPrice * (p.stockQuantity ?? 0))} /></li>
        <li><Stat label="Di situs" value={p.availability === "available" ? "Tersedia" : p.availability === "preorder" ? "Pre-order" : "Habis"} note="Ikut stok otomatis, kecuali pre-order" /></li>
      </ul>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5"><h2 className="mb-4 text-2xl">Catat mutasi</h2><MovementForm productId={p.id} suppliers={sups} supplierId={p.supplierId} /></section>
        <section className="rounded-xl border border-line bg-white p-5"><h2 className="mb-4 text-2xl">Pengaturan stok</h2><ConfigForm productId={p.id} suppliers={sups} initial={{ minStock: p.minStock, leadTimeDays: p.leadTimeDays, stockLocation: p.stockLocation ?? "", supplierId: p.supplierId }} /></section>
      </div>
      <h2 className="mb-3 mt-10 text-2xl">50 mutasi terakhir</h2>
      <MovementTable rows={moves.map((m) => ({ ...m, product: undefined }))} />
    </>
  );
}
