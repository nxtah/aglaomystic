import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCard } from "@/components/catalog/ProductCard";

export const metadata = { title: "Styleguide", robots: { index: false } };

export default function Styleguide() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Container className="space-y-12 py-12">
      <h1 className="text-5xl">Styleguide</h1>
      <section className="space-y-3">
        <h2 className="text-3xl">Button</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Loading</Button>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <Input label="Nama" placeholder="Nama lengkap" required />
        <Input label="WhatsApp" error="Nomor tidak valid" defaultValue="abc" />
        <Select label="Jenis inquiry"><option>Produk</option><option>Konsultasi</option></Select>
        <Textarea label="Pesan" hint="Opsional" />
      </section>
      <section className="flex flex-wrap gap-2">
        <Badge>Neutral</Badge><Badge tone="success">Success</Badge><Badge tone="error">Error</Badge><Badge tone="muted">Muted</Badge>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        <Card>Card</Card><Skeleton className="h-24" />
        <EmptyState title="Kosong" description="Tidak ada data." />
      </section>
      <section className="grid max-w-xs grid-cols-1">
        <ProductCard slug="x" name="Contoh Produk" category="Kategori" price={150000} available placeholder />
      </section>
    </Container>
  );
}
