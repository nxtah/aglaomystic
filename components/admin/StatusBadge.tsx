import { Badge } from "@/components/ui/Badge";

const map: Record<string, { label: string; tone: "neutral" | "success" | "error" | "muted" }> = {
  draft: { label: "Draf", tone: "muted" },
  published: { label: "Terbit", tone: "success" },
  archived: { label: "Diarsipkan", tone: "neutral" },
  pending: { label: "Menunggu", tone: "muted" },
  hidden: { label: "Disembunyikan", tone: "neutral" },
};

export function StatusBadge({ status }: { status: string }) {
  const m = map[status] ?? { label: status, tone: "neutral" as const };
  return <Badge tone={m.tone}>{m.label}</Badge>;
}
