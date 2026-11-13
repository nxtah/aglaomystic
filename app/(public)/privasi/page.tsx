import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";

export const metadata = { title: "Kebijakan Privasi", alternates: { canonical: "/privasi" } };

export default function Privasi() {
  return (
    <>
    <PageHeader title="Kebijakan Privasi" leaf="silver" seed={33} />
    <Container className="max-w-3xl py-16">
      <p className="text-lg text-muted">Teks kebijakan privasi belum disediakan. Perlu diisi dan ditinjau sebelum form inquiry aktif.</p>
    </Container>
    </>
  );
}
