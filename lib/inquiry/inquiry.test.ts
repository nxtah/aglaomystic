import { describe, expect, it } from "vitest";
import { inquirySchema } from "./schema";
import { buildWhatsAppUrl } from "./whatsapp";

const base = { customerName: "Budi", whatsappNumber: "08123456789", inquiryType: "general", privacyConsent: true, submissionKey: crypto.randomUUID() };

describe("inquirySchema", () => {
  it("terima input valid dan normalisasi nomor", () => {
    const r = inquirySchema.safeParse(base);
    expect(r.success && r.data.whatsappNumber).toBe("628123456789");
  });
  it("tolak tanpa persetujuan privasi", () => {
    expect(inquirySchema.safeParse({ ...base, privacyConsent: false }).success).toBe(false);
  });
  it("tolak nomor tidak valid", () => {
    expect(inquirySchema.safeParse({ ...base, whatsappNumber: "123" }).success).toBe(false);
  });
  it("layanan offline wajib area dan alamat", () => {
    expect(inquirySchema.safeParse({ ...base, inquiryType: "service" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...base, inquiryType: "service", serviceArea: "Bekasi", address: "Jl. A" }).success).toBe(true);
  });
  it("email kosong dianggap tidak diisi, email salah ditolak", () => {
    expect(inquirySchema.safeParse({ ...base, email: "" }).success).toBe(true);
    expect(inquirySchema.safeParse({ ...base, email: "x" }).success).toBe(false);
  });
  it("tolak honeypot terisi", () => {
    expect(inquirySchema.safeParse({ ...base, website: "spam" }).success).toBe(false);
  });
});

describe("buildWhatsAppUrl", () => {
  it("null jika nomor belum dikonfigurasi", () => {
    expect(buildWhatsAppUrl(undefined, { inquiryId: 1, name: "A", type: "general" })).toBeNull();
  });
  it("URL-encode pesan dan sertakan referensi", () => {
    const u = buildWhatsAppUrl("+6281234567890", { inquiryId: 7, name: "Budi & Ani", type: "product", productName: "Monstera" })!;
    expect(u.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
    const text = decodeURIComponent(u.split("text=")[1]);
    expect(text).toContain("Budi & Ani");
    expect(text).toContain("Ref: #7");
    expect(u).not.toContain(" ");
  });
});
