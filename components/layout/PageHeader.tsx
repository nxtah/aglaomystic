import { AglaoLeaf, type LeafVariant } from "@/components/botanic/AglaoLeaf";
import { Container } from "@/components/ui/Container";

/**
 * Kepala halaman dalam: bidang kanopi gelap melengkung di bawah, judul naik per kata,
 * dua daun prosedural bergerak paralaks. `variant` membedakan suasana tiap halaman.
 */
export function PageHeader({
  title,
  description,
  children,
  leaf = "red",
  seed = 6,
}: {
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  leaf?: LeafVariant;
  seed?: number;
}) {
  return (
    <section className="grain relative overflow-hidden rounded-b-[2.5rem] bg-deep-forest pb-16 pt-36 text-ivory sm:rounded-b-[4rem] sm:pb-24 sm:pt-44">
      <div aria-hidden className="pointer-events-none absolute -right-10 top-16 flex items-end sm:right-[4%]">
        <div data-parallax="0.35"><AglaoLeaf variant={leaf} seed={seed} className="h-56 w-auto -rotate-[28deg] opacity-90 sm:h-80" /></div>
        <div data-parallax="0.15" className="-ml-14"><AglaoLeaf variant={leaf === "silver" ? "emerald" : "silver"} seed={seed + 9} className="h-44 w-auto rotate-[22deg] opacity-80 sm:h-64" /></div>
      </div>
      <Container className="relative">
        <h1 data-lines className="max-w-[14ch] text-5xl text-ivory sm:text-7xl lg:text-8xl">{title}</h1>
        {description && <div className="mt-6 max-w-[52ch] text-lg text-ivory/75">{description}</div>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </section>
  );
}
