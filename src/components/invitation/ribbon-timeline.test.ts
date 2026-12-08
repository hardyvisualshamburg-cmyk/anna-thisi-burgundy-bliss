import { describe, expect, it } from "vitest";
import { RIBBON, phaseAt } from "./ribbon-timeline";

describe("Silk ribbon reveal", () => {
  it("unties before the bands slide off, and the card unfolds only after the ribbon starts leaving", () => {
    expect(RIBBON.slide[0]).toBeGreaterThan(RIBBON.untie[0]);
    expect(RIBBON.unfold[0]).toBeGreaterThan(RIBBON.slide[0]);
    expect(RIBBON.content).toBeGreaterThan(RIBBON.unfold[0]);
    expect(RIBBON.done).toBeGreaterThan(RIBBON.content);
  });
  it("tugs a tail first, then slips one loop after the other", () => {
    expect(RIBBON.loopA[0]).toBeGreaterThan(RIBBON.pull[0]);
    expect(RIBBON.loopB[0]).toBeGreaterThan(RIBBON.loopA[0]);
    expect(RIBBON.loopB[1]).toBeLessThanOrEqual(RIBBON.untie[1]);
  });
  it("reports the phase over time", () => {
    expect(phaseAt(-1)).toBe("closed");
    expect(phaseAt(0.2)).toBe("untie");
    expect(phaseAt(2)).toBe("unfold");
    expect(phaseAt(3)).toBe("open");
  });
});
