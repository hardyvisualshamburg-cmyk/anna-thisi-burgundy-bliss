import { describe, expect, it } from "vitest";
import { variantForToken } from "./variant-tokens.server";

describe("invitation variant links", () => {
  it("shows the church wedding only with its private code", () => {
    expect(variantForToken("GEWj9PDWdQc4")).toBe("kirche");
  });
  it("falls back to the civil ceremony for missing or unknown codes", () => {
    expect(variantForToken(undefined)).toBe("standesamt");
    expect(variantForToken("kirche")).toBe("standesamt");
  });
});
