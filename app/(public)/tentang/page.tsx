import { Container } from "@/components/ui/Container";

export const metadata = { title: "Tentang Kami", alternates: { canonical: "/tentang" } };

export default function Tentang() {
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-5xl">Tentang Aglaomystic</h1>
      <p className="mt-6 leading-relaxed text-muted">Teks filosofi brand belum disediakan. Bagian ini diisi admin melalui CMS.</p>
    </Container>
  );
}
