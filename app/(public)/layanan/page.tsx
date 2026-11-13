import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Layanan", description: "Konsultasi dan layanan tanaman offline di Jabodetabek.", alternates: { canonical: "/layanan" } };

export default function Layanan() {
  return (
    <Container className="py-12">
      <h1 className="text-5xl">Layanan</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-2xl">Konsultasi tanaman</h2>
          <p className="mt-2 text-sm text-muted">Tanyakan pemilihan dan perawatan tanaman. Detail layanan akan diisi admin.</p>
        </Card>
        <Card>
          <h2 className="text-2xl">Layanan offline Jabodetabek</h2>
          <p className="mt-2 text-sm text-muted">Penilaian dan penanganan tanaman di lokasi. Cakupan wilayah dan biaya belum dikonfirmasi; tidak ada janji ketersediaan atau tarif di halaman ini.</p>
        </Card>
      </div>
      <h2 className="mt-12 text-3xl">Cara meminta layanan</h2>
      <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
        <li>Isi formulir permintaan layanan.</li>
        <li>Data tersimpan, lalu Anda diarahkan ke WhatsApp.</li>
        <li>Tim kami menghubungi untuk konfirmasi.</li>
      </ol>
      <Button href="/kontak?jenis=layanan" className="mt-8">Minta layanan</Button>
    </Container>
  );
}
