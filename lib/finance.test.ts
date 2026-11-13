import { describe, expect, it } from "vitest";
import { parseRange, summarize } from "./finance";

describe("summarize", () => {
  it("arus kas bersih = pemasukan - pengeluaran", () => {
    expect(summarize([{ amount: 500000 }, { amount: 250000 }], [{ amount: 300000 }])).toEqual({ totalIncome: 750000, totalExpenses: 300000, netCashflow: 450000 });
  });
  it("bisa negatif", () => expect(summarize([], [{ amount: 10 }]).netCashflow).toBe(-10));
  it("kosong = 0", () => expect(summarize([], [])).toEqual({ totalIncome: 0, totalExpenses: 0, netCashflow: 0 }));
});

describe("parseRange", () => {
  it("default 30 hari", () => expect(parseRange(undefined, "2026-11-30")).toEqual({ start: "2026-11-01", end: "2026-11-30" }));
  it("abaikan format salah", () => expect(parseRange("x", "2026-11-30").start).toBe("2026-11-01"));
  it("start > end dikoreksi", () => expect(parseRange("2026-12-05", "2026-11-30").start).toBe("2026-11-30"));
});
