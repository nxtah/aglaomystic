import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { listCategories } from "@/lib/queries/public";

export const metadata = { title: "Kategori Tanaman", alternates: { canonical: "/kategori" } };

export default async function Kategori() {
  const categories = await listCategories();
  return (
    <Container className="py-12">
      <h1 className="text-5xl">Kategori Tanaman</h1>
      {categories.length === 0 ? (
        <div className="mt-8"><EmptyState title="Belum ada kategori" /></div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/katalog?kategori=${c.slug}`} className="block h-full">
                <Card className="h-full transition-colors hover:bg-soft-sage">
                  <h2 className="text-2xl">{c.name}</h2>
                  <p className="mt-2 text-sm text-muted">{c.description}</p>
                  <p className="mt-4 text-xs text-muted">{c.productCount} produk</p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
