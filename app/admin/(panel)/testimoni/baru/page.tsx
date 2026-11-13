import { requireAdmin } from "@/lib/auth";
import { TestimonialForm } from "../TestimonialForm";

export default async function BaruTestimoni() {
  await requireAdmin();
  return (<><h1 className="mb-6 text-4xl">Testimoni baru</h1><TestimonialForm id={null} initial={{ displayName: "", content: "", consentConfirmed: false, status: "pending" }} /></>);
}
