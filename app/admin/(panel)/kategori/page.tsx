import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { deleteCategory } from "./actions";

export const metadata = { title: "Kategori | Admin" };

export default async function KategoriAdmin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const rows = await db
    .select({ id: categories.id, name: categories.name, slug: categories.slug, status: categories.status, n: count(products.id) })
    .from(categories).leftJoin(products, eq(products.categoryId, categories.id)).groupBy(categories.id).orderBy(categories.sortOrder, categories.name);
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Kategori</h1><Button href="/admin/kategori/baru">Tambah kategori</Button></div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Belum ada kategori" description="Buat kategori pertama untuk mengelompokkan produk." /> : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted"><tr><th className="p-3">Nama</th><th className="p-3">Slug</th><th className="p-3">Produk</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="p-3 font-medium"><Link href={`/admin/kategori/${r.id}`} className="underline">{r.name}</Link></td>
                    <td className="p-3 text-muted">{r.slug}</td><td className="p-3">{r.n}</td><td className="p-3"><StatusBadge status={r.status} /></td>
                    <td className="p-3 text-right"><form action={deleteCategory.bind(null, r.id)}><DeleteButton title={`Hapus kategori "${r.name}"?`} description="Tindakan ini tidak bisa dibatalkan." /></form></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
