import { Container } from "@/components/ui/Container";

export const metadata = { title: "Kebijakan Privasi", alternates: { canonical: "/privasi" } };

export default function Privasi() {
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-5xl">Kebijakan Privasi</h1>
      <p className="mt-6 text-muted">Teks kebijakan privasi belum disediakan. Perlu diisi dan ditinjau sebelum form inquiry aktif.</p>
    </Container>
  );
}
