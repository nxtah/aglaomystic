import { PageHeader } from "@/components/layout/PageHeader";
import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { InquiryForm } from "@/components/inquiry/InquiryForm";
import { getProduct } from "@/lib/queries/public";

export const metadata = { title: "Kontak", description: "Kirim permintaan produk, konsultasi, atau layanan.", alternates: { canonical: "/kontak" } };

type SP = Promise<{ [k: string]: string | string[] | undefined }>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

async function Form({ searchParams }: { searchParams: SP }) {
  await connection(); // kunci idempoten unik per request, bukan hasil prerender
  const sp = await searchParams;
  const slug = one(sp.produk);
  const product = slug ? await getProduct(slug) : null;
  const jenis = one(sp.jenis);
  const defaultType = product ? "product" : jenis === "layanan" ? "service" : jenis === "konsultasi" ? "consultation" : "general";
  const qs = new URLSearchParams();
  if (slug) qs.set("produk", slug);
  if (jenis) qs.set("jenis", jenis);
  return (
    <InquiryForm
      submissionKey={crypto.randomUUID()}
      defaultType={defaultType}
      product={product ? { slug: product.slug, name: product.name } : undefined}
      sourcePath={`/kontak${qs.size ? `?${qs}` : ""}`}
      utm={{ utmSource: one(sp.utm_source), utmMedium: one(sp.utm_medium), utmCampaign: one(sp.utm_campaign) }}
    />
  );
}

export default function Kontak({ searchParams }: { searchParams: SP }) {
  return (
    <>
    <PageHeader title="Kontak" description="Isi formulir, lalu kami arahkan Anda ke WhatsApp." leaf="red" seed={44} />
    <Container className="relative z-10 -mt-10 sm:-mt-12">
      <div className="mx-auto max-w-2xl rounded-[2rem] bg-white p-6 shadow-[0_24px_60px_-30px_rgb(14_42_32/.5)] ring-1 ring-deep-forest/5 sm:p-10">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </Container>
    </>
  );
}
