import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";

export const metadata = { title: "Tentang Kami", alternates: { canonical: "/tentang" } };

export default function Tentang() {
  return (
    <>
    <PageHeader title="Tentang Aglaomystic" leaf="lipstick" seed={27} />
    <Container className="max-w-3xl py-16">
      <p className="text-lg leading-relaxed text-muted">Teks filosofi brand belum disediakan. Bagian ini diisi admin melalui CMS.</p>
    </Container>
    </>
  );
}
