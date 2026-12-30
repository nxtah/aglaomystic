export const MAX_ARTICLE_PDF_BYTES = 5 * 1024 * 1024;

export function isArticlePdf(bytes: Uint8Array): boolean {
  return new TextDecoder().decode(bytes.subarray(0, 8)).match(/^%PDF-[12]\.\d$/) !== null;
}
