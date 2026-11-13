import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_ROOT } from "@/lib/storage";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  if (parts.length !== 2 || !/^(products|articles)$/.test(parts[0]) || !/^[0-9a-f-]+\.(jpg|png|webp)$/.test(parts[1]))
    return new Response("Not found", { status: 404 });
  try {
    const file = await readFile(path.join(UPLOAD_ROOT, parts[0], parts[1]));
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": TYPES[parts[1].split(".")[1]], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
