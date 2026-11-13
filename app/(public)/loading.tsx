import { Container } from "@/components/ui/Container";
import { LeafLoader } from "@/components/motion/LeafLoader";

export default function Loading() {
  return <Container className="flex min-h-[50vh] items-center justify-center py-24"><LeafLoader label="Memuat halaman" /></Container>;
}
