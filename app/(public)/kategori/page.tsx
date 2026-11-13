import { PageHeader } from "@/components/layout/PageHeader";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";
import { EmptyState } from "@/components/ui/EmptyState";
import { listCategories } from "@/lib/queries/public";

export const metadata = { title: "Kategori Tanaman", alternates: { canonical: "/kategori" } };

export default async function Kategori() {
  const categories = await listCategories();
  return (
    <>
    <PageHeader title="Kategori Tanaman" description="Kelompok tanaman berdasarkan jenis dan kebutuhan perawatannya." leaf="emerald" seed={10} />
    <Container className="py-16">
      {categories.length === 0 ? (
        <div><EmptyState title="Belum ada kategori" /></div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/katalog?kategori=${c.slug}`} className="group relative flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-[2rem] bg-deep-forest p-7 text-ivory">
                <AglaoLeaf aria-hidden variant={(["red", "silver", "emerald", "lipstick"] as const)[i % 4]} seed={i * 5 + 3} className="pointer-events-none absolute -bottom-10 -right-8 h-72 w-auto rotate-[-20deg] transition-transform duration-1000 ease-(--ease-leaf) group-hover:rotate-[-4deg] group-hover:scale-105" />
                <p className="relative text-sm text-ivory/60">{c.productCount} produk</p>
                <div className="relative max-w-[70%]">
                  <h2 className="text-4xl text-ivory">{c.name}</h2>
                  {c.description && <p className="mt-2 text-sm text-ivory/70">{c.description}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
    </>
  );
}
