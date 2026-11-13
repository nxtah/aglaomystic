import { asc, count, eq } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { articleCategories, articles } from "@/lib/db/schema";
import { deleteArticleCategory } from "../actions";
import { CategoryRow } from "./CategoryRow";

export const metadata = { title: "Kategori artikel | Admin" };

export default async function KategoriArtikel() {
  await requireAdmin();
  const rows = await db.select({ id: articleCategories.id, name: articleCategories.name, sortOrder: articleCategories.sortOrder, n: count(articles.id) })
    .from(articleCategories).leftJoin(articles, eq(articles.categoryId, articleCategories.id)).groupBy(articleCategories.id).orderBy(asc(articleCategories.sortOrder));
  return (
    <>
      <p className="text-sm"><Link href="/admin/artikel" className="underline">Artikel</Link> / Kategori</p>
      <h1 className="mt-1 text-4xl">Kategori artikel</h1>
      <ul className="mt-6 max-w-2xl divide-y divide-line rounded-xl border border-line bg-white">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-0 flex-1"><CategoryRow id={r.id} name={r.name} sortOrder={r.sortOrder} /></div>
            <span className="text-xs text-muted">{r.n} artikel</span>
            <form action={deleteArticleCategory.bind(null, r.id)}><DeleteButton title={`Hapus kategori "${r.name}"?`} description={r.n ? `${r.n} artikel akan menjadi tanpa kategori.` : "Kategori belum dipakai."} /></form>
          </li>
        ))}
        <li className="p-3"><CategoryRow id={null} /></li>
      </ul>
    </>
  );
}
