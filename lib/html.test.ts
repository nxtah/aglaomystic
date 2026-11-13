import { describe, expect, it } from "vitest";
import { extractH3, firstParagraph, sanitizeArticleHtml, toArticleHtml } from "./html";

describe("sanitizeArticleHtml", () => {
  it("buang script, event handler, javascript:", () => {
    const out = sanitizeArticleHtml('<p onclick="x()">a</p><script>alert(1)</script><a href="javascript:alert(1)">b</a>');
    expect(out).not.toMatch(/script|onclick|javascript:/);
  });
  it("img hanya dari /uploads/articles", () => {
    expect(sanitizeArticleHtml('<img src="https://evil.test/x.png">')).toBe("");
    expect(sanitizeArticleHtml('<img src="/uploads/articles/00000000-0000-4000-8000-000000000000.webp" alt="daun">')).toContain("<img");
  });
  it("link eksternal diberi rel noopener", () => {
    expect(sanitizeArticleHtml('<a href="https://x.test">x</a>')).toContain('rel="noopener noreferrer nofollow"');
  });
});

describe("helper", () => {
  it("teks biasa jadi paragraf ter-escape", () => expect(toArticleHtml("a <b>\n\nc")).toBe("<p>a &lt;b&gt;</p><p>c</p>"));
  it("ambil h3", () => expect(extractH3("<h3>Satu</h3><p>x</p><h3>Dua &amp; Tiga</h3>")).toEqual(["Satu", "Dua & Tiga"]));
  it("paragraf pertama", () => expect(firstParagraph("<h2>x</h2><p>Halo <em>dunia</em></p><p>b</p>")).toBe("Halo dunia"));
});

import { groupH3 } from "./html";
describe("groupH3", () => {
  it("pisahkan before, item, after", () => {
    const g = groupH3("<p>a</p><blockquote><p>q</p></blockquote><h3>Satu</h3><p>s</p><h3>Dua</h3><p>d</p><p>tutup</p>");
    expect(g.before).toBe("<p>a</p><blockquote><p>q</p></blockquote>");
    expect(g.items).toEqual([{ title: "Satu", body: "<p>s</p>" }, { title: "Dua", body: "<p>d</p>" }]);
    expect(g.after).toBe("<p>tutup</p>");
  });
});
