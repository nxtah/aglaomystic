import { Container } from "@/components/ui/Container";
import { LeafLoader } from "@/components/motion/LeafLoader";

export default function Loading() {
  return <Container className="flex min-h-[70vh] items-center justify-center pb-24 pt-36"><LeafLoader label="Memuat halaman" /></Container>;
}
