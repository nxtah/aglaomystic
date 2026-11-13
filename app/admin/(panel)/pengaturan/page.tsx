import { requireAdmin } from "@/lib/auth";
import { readSettings } from "@/lib/settings";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "Pengaturan | Admin" };

export default async function Pengaturan() {
  await requireAdmin();
  return (<><h1 className="mb-6 text-4xl">Pengaturan</h1><SettingsForm initial={await readSettings()} /></>);
}
