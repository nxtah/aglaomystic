import { requireAdmin } from "@/lib/auth";
import { CategoryForm } from "../CategoryForm";

export default async function BaruKategori() {
  await requireAdmin();
  return (<><h1 className="mb-6 text-4xl">Kategori baru</h1><CategoryForm id={null} initial={{ name: "", slug: "", description: "", sortOrder: 0, status: "draft" }} /></>);
}
