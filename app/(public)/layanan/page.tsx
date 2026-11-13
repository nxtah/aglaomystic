import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Layanan", description: "Konsultasi dan layanan tanaman offline di Jabodetabek.", alternates: { canonical: "/layanan" } };

export default function Layanan() {
  return (
    <>
    <PageHeader title="Layanan" description="Konsultasi dan layanan tanaman offline di Jabodetabek." leaf="silver" seed={22} />
    <Container className="py-16">
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <h2 className="text-3xl">Konsultasi tanaman</h2>
          <p className="mt-2 text-sm text-muted">Tanyakan pemilihan dan perawatan tanaman. Detail layanan akan diisi admin.</p>
        </Card>
        <Card>
          <h2 className="text-3xl">Layanan offline Jabodetabek</h2>
          <p className="mt-2 text-sm text-muted">Penilaian dan penanganan tanaman di lokasi. Cakupan wilayah dan biaya belum dikonfirmasi; tidak ada janji ketersediaan atau tarif di halaman ini.</p>
        </Card>
      </div>
      <h2 data-lines className="mt-20 text-4xl sm:text-5xl">Cara meminta layanan</h2>
      <ol className="mt-8 grid gap-5 md:grid-cols-3">
        {["Isi formulir permintaan layanan.", "Data tersimpan, lalu Anda diarahkan ke WhatsApp.", "Tim kami menghubungi untuk konfirmasi."].map((t, i) => (
          <li key={i} className="relative rounded-[2rem] bg-soft-sage p-7">
            <span aria-hidden className="font-display text-6xl font-semibold text-deep-forest/20">{i + 1}</span>
            <p className="mt-4 text-lg text-deep-forest">{t}</p>
          </li>
        ))}
      </ol>
      <Button href="/kontak?jenis=layanan" className="mt-10">Minta layanan</Button>
    </Container>
    </>
  );
}
