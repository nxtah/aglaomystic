import { and, eq, gte, ilike, lt, or } from "drizzle-orm";
import { inquiries } from "@/lib/db/schema";

import { STATUS_LABEL, TYPE_LABEL } from "./labels";
type Sp = Record<string, string | undefined>;

export function leadsWhere(sp: Sp) {
  const q = sp.q?.trim();
  const esc = q?.replace(/[%_\\]/g, "\\$&");
  const status = (Object.keys(STATUS_LABEL) as (keyof typeof STATUS_LABEL)[]).find((s) => s === sp.status);
  const type = (Object.keys(TYPE_LABEL) as (keyof typeof TYPE_LABEL)[]).find((t) => t === sp.jenis);
  const from = sp.dari && /^\d{4}-\d{2}-\d{2}$/.test(sp.dari) ? new Date(`${sp.dari}T00:00:00+07:00`) : undefined;
  const to = sp.sampai && /^\d{4}-\d{2}-\d{2}$/.test(sp.sampai) ? new Date(new Date(`${sp.sampai}T00:00:00+07:00`).getTime() + 86_400_000) : undefined;
  return and(
    esc ? or(ilike(inquiries.customerName, `%${esc}%`), ilike(inquiries.whatsappNumber, `%${esc}%`)) : undefined,
    status ? eq(inquiries.status, status) : undefined,
    type ? eq(inquiries.inquiryType, type) : undefined,
    from && !isNaN(from.getTime()) ? gte(inquiries.createdAt, from) : undefined,
    to && !isNaN(to.getTime()) ? lt(inquiries.createdAt, to) : undefined,
  );
}
