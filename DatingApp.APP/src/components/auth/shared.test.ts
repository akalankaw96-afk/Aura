import { describe, expect, it } from "vitest";
import { formatPhone } from "./shared";

describe("formatPhone", () => {
  it("shows the full Sri Lankan number whatever form it is stored in", () => {
    for (const v of ["771234567", "0771234567", "94771234567", "+94771234567", "+94 77 123 4567"]) {
      expect(formatPhone(v)).toBe("+94 77 123 4567");
    }
  });
  it("keeps numbers from other countries as stored", () => {
    expect(formatPhone("+447700900123")).toBe("+447700900123");
  });
});
