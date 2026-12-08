import { describe, expect, it } from "vitest";
import { RIBBON, phaseAt } from "./ribbon-timeline";

describe("Silk band reveal", () => {
  it("releases the band before it slides off, and unfolds only after the band starts leaving", () => {
    expect(RIBBON.slide[0]).toBeGreaterThan(RIBBON.untie[0]);
    expect(RIBBON.unfold[0]).toBeGreaterThan(RIBBON.slide[0]);
    expect(RIBBON.content).toBeGreaterThan(RIBBON.unfold[0]);
    expect(RIBBON.done).toBeGreaterThan(RIBBON.content);
  });
  it("keeps the medallion release inside the band's exit", () => {
    expect(RIBBON.untie[0]).toBe(0);
    expect(RIBBON.untie[1]).toBeLessThanOrEqual(RIBBON.slide[1]);
  });
  it("reports the phase over time", () => {
    expect(phaseAt(-1)).toBe("closed");
    expect(phaseAt(0.2)).toBe("untie");
    expect(phaseAt(2)).toBe("unfold");
    expect(phaseAt(3)).toBe("open");
  });
});
