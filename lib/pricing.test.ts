import { describe, expect, it } from "vitest";
import { pricing } from "./pricing";

describe("pricing", () => {
  it("hitung laba, markup, margin", () => {
    expect(pricing(150000, 100000)).toEqual({ grossProfit: 50000, markupPct: 50, marginPct: expect.closeTo(33.33, 1) });
  });
  it("markup null jika modal 0, margin null jika harga jual 0", () => {
    expect(pricing(100, 0).markupPct).toBeNull();
    expect(pricing(0, 100).marginPct).toBeNull();
  });
  it("null jika salah satu kosong", () => {
    expect(pricing(null, 100).grossProfit).toBeNull();
    expect(pricing(100, null).grossProfit).toBeNull();
  });
});
