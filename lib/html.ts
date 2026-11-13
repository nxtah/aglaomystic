import sanitize from "sanitize-html";

/** Sanitasi HTML artikel dari editor. Wajib dipanggil di server sebelum disimpan DAN sebelum dirender. */
export function sanitizeArticleHtml(html: string): string {
  return sanitize(html, {
    allowedTags: ["p", "h2", "h3", "h4", "strong", "em", "u", "s", "ul", "ol", "li", "blockquote", "a", "img", "hr", "br", "figure", "figcaption"],
    allowedAttributes: { a: ["href", "rel", "target"], img: ["src", "alt", "width", "height"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: [] },
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => frame.tag === "img" && !/^\/uploads\/articles\/[0-9a-f-]+\.(jpg|png|webp)$/.test(frame.attribs.src ?? ""),
    transformTags: {
      a: (tag, attribs) => {
        const external = /^https?:\/\//.test(attribs.href ?? "");
        return { tagName: tag, attribs: { href: attribs.href ?? "#", ...(external ? { rel: "noopener noreferrer nofollow", target: "_blank" } : {}) } };
      },
    },
  });
}

/** Konten lama berupa teks biasa: ubah ke paragraf HTML yang aman. */
export function toArticleHtml(content: string): string {
  if (/^\s*</.test(content)) return sanitizeArticleHtml(content);
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return content.split(/\n{2,}/).map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");
}

const decode = (t: string) => t.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const strip = (t: string) => decode(t.replace(/<[^>]+>/g, "")).trim();

/** Teks judul tingkat 3 (dipakai sebagai pratinjau langkah/poin di hub edukasi). */
export function extractH3(html: string): string[] {
  return [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => strip(m[1])).filter(Boolean);
}

/** Paragraf pertama sebagai ringkasan bila excerpt kosong (tanpa mengarang teks). */
export function firstParagraph(html: string, max = 220): string {
  const m = /<p[^>]*>([\s\S]*?)<\/p>/.exec(html);
  const t = m ? strip(m[1]) : "";
  return t.length > max ? `${t.slice(0, max).replace(/\s+\S*$/, "")}…` : t;
}

export type H3Group = { before: string; items: { title: string; body: string }[]; after: string };

/**
 * Kelompokkan HTML menjadi: konten sebelum h3 pertama, pasangan (h3 + satu blok berikutnya), dan sisa setelahnya.
 * Dipakai layout "steps" dan "values". Input harus sudah disanitasi.
 */
export function groupH3(html: string): H3Group {
  const blocks = html.match(/<(p|h2|h3|h4|ul|ol|blockquote|figure|hr)[^>]*>[\s\S]*?<\/\1>|<(?:hr|img|br)[^>]*\/?>/g) ?? [];
  const out: H3Group = { before: "", items: [], after: "" };
  let i = 0;
  while (i < blocks.length && !blocks[i].startsWith("<h3")) out.before += blocks[i++];
  while (i < blocks.length && blocks[i].startsWith("<h3")) {
    const title = strip(blocks[i].replace(/^<h3[^>]*>|<\/h3>$/g, ""));
    const next = blocks[i + 1];
    const hasBody = next && !next.startsWith("<h3");
    out.items.push({ title, body: hasBody ? next : "" });
    i += hasBody ? 2 : 1;
  }
  out.after = blocks.slice(i).join("");
  return out;
}
