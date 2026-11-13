import "server-only";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { SETTING_KEYS, type Settings } from "./settings-keys";

/** Baca langsung dari DB (tanpa cache). Dipakai server action dan admin. */
export async function readSettings(): Promise<Settings> {
  const rows = await db.select().from(siteSettings);
  const out = Object.fromEntries(SETTING_KEYS.map((k) => [k, ""])) as Settings;
  for (const r of rows) if ((SETTING_KEYS as readonly string[]).includes(r.key)) out[r.key as keyof Settings] = r.value ?? "";
  return out;
}
