import { describe, expect, it } from "vitest";
import { normalizeIdPhone } from "./phone";

describe("normalizeIdPhone", () => {
  it.each([
    ["0812-3456-7890", "6281234567890"],
    ["+62 812 3456 7890", "6281234567890"],
    ["81234567890", "6281234567890"],
    ["6281234567890", "6281234567890"],
  ])("%s -> %s", (i, o) => expect(normalizeIdPhone(i)).toBe(o));
  it.each(["", "abc", "0812", "+1 555 123 4567", "08123456789012345678"])("tolak %s", (i) => expect(normalizeIdPhone(i)).toBeNull());
});
