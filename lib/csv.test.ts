import { describe, expect, it } from "vitest";
import { csvCell, csvRow } from "./csv";

describe("csv", () => {
  it("escape kutip dan koma", () => expect(csvCell('a "b", c')).toBe('"a ""b"", c"'));
  it("netralkan formula", () => expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`));
  it("null jadi kosong", () => expect(csvRow([null, 1])).toBe('"","1"'));
});
