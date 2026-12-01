import { describe, expect, it } from "vitest";
import { SEGMENTS, segmentOf, type Segment } from "./options";
import { buildMessages, parseCaptions, templateCaptions } from "./prompt";

describe("caption", () => {
  it("parse JSON berpagar dan buang kunci asing", () => expect(parseCaptions('```json\n{"tiktok":" a ","x":"b"}\n```', ["tiktok"])).toEqual({ tiktok: "a" }));
  it("jawaban rusak jadi null", () => { expect(parseCaptions("maaf", ["tiktok"])).toBeNull(); expect(parseCaptions('{"tiktok":"a', ["tiktok"])).toBeNull(); expect(parseCaptions('{"tiktok":1}', ["tiktok"])).toBeNull(); });
  it("segmen dari lead", () => { expect(segmentOf("converted", "service")).toBe("pelanggan"); expect(segmentOf("new", "service")).toBe("layanan"); expect(segmentOf("follow_up", "product")).toBe("followup"); });
  const input = (segment: Segment) => ({ platforms: ["wa_chat" as const], segment, goal: "jual" as const, tone: "hangat" as const, emoji: true, notes: "", product: null });
  it("tiap segmen punya template dan prompt berbeda", () => {
    const ks = Object.keys(SEGMENTS) as Segment[];
    expect(new Set(ks.map((k) => templateCaptions(input(k)).wa_chat)).size).toBe(ks.length);
    expect(new Set(ks.map((k) => buildMessages(input(k))[1].content)).size).toBe(ks.length);
  });
});
