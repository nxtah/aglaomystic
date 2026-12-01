import { describe, expect, it } from "vitest";
import { abc, allocate, change, restock, velocity } from "./bi";

const base = { id: 1, name: "A", stock: 5, minStock: 2, leadTimeDays: 7, cost: 10_000, sold30: 30, sold90: 90, ageDays: 200 };
describe("restock", () => {
  it("laju stabil 1/hari", () => expect(velocity(base)).toBeCloseTo(1));
  it("produk laris & tipis jadi mendesak", () => {
    const r = restock(base);
    expect(r).toMatchObject({ priority: "urgent", reorderPoint: 11, daysLeft: 5, suggest: 34, estCost: 340_000, confidence: "tinggi" });
  });
  it("stok cukup tidak disarankan", () => expect(restock({ ...base, stock: 100 })).toMatchObject({ suggest: 0, priority: "ok" }));
  it("tidak pernah laku tidak disarankan beli walau habis", () => expect(restock({ ...base, stock: 0, sold30: 0, sold90: 0, ageDays: null })).toMatchObject({ suggest: 0, priority: "ok" }));
  it("satu penjualan hari ini tidak meledak", () => expect(velocity({ sold30: 1, sold90: 1, ageDays: 0 })).toBeCloseTo(1 / 14));
});
it("abc: produk terbesar selalu A", () => expect(abc([{ revenue: 5 }, { revenue: 90 }, { revenue: 5 }]).map((r) => r.cls)).toEqual(["A", "B", "C"]));
it("change null bila pembanding 0", () => { expect(change(5, 0)).toBeNull(); expect(change(15, 10)).toBe(50); });
it("diskon proporsional", () => expect(allocate(60, 100, 10) + allocate(40, 100, 10)).toBe(90));
