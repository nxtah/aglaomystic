import { describe, expect, it } from "vitest";
import { isArticlePdf } from "./article-pdf";

describe("isArticlePdf", () => {
  it.each(["%PDF-1.7\n", "%PDF-2.0\r\n"])("accepts the %j header", (input) => {
    expect(isArticlePdf(new TextEncoder().encode(input))).toBe(true);
  });

  it.each(["", "%PDF", "text\n%PDF-1.7", "%PDF-1.x", "<html>"])("rejects %j", (input) => {
    expect(isArticlePdf(new TextEncoder().encode(input))).toBe(false);
  });
});
