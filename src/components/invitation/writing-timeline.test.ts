import { describe, expect, it } from 'vitest';
import { BEATS, glyphWindow } from './writing-timeline';

describe('Handwritten reveal', () => {
  it('writes the names before the watercolour blooms and the details appear', () => {
    expect(BEATS.firstName[1]).toBeLessThanOrEqual(BEATS.ampersand[0]);
    expect(BEATS.ampersand[1]).toBeLessThanOrEqual(BEATS.secondName[0]);
    expect(BEATS.details).toBeGreaterThan(BEATS.secondName[1]);
    expect(BEATS.done).toBeGreaterThan(BEATS.extras);
  });
  it('writes glyphs one after another and finishes the line on time', () => {
    const w = [3, 1, 2];
    const a = glyphWindow(BEATS.firstName, w, 0), b = glyphWindow(BEATS.firstName, w, 1), c = glyphWindow(BEATS.firstName, w, 2);
    expect(a.start).toBe(BEATS.firstName[0]);
    expect(b.start).toBeCloseTo(a.start + a.duration);
    expect(c.start + c.duration).toBeCloseTo(BEATS.firstName[1]);
    expect(a.duration).toBeGreaterThan(b.duration);
  });
});
