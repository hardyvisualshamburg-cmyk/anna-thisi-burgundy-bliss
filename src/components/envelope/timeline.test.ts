import { describe, expect, it } from 'vitest';
import { envelopePose, OPEN_DURATION } from './timeline';

describe('Real paper opening', () => {
  it('starts with the sealed flap closed', () => {
    expect(envelopePose(0).flap).toBe(0);
    expect(envelopePose(0).sealRelease).toBe(0);
  });
  it('bends the paper during unfolding rather than moving a rigid flap', () => {
    expect(envelopePose(1.3).curl).toBeGreaterThan(0.5);
  });
  it('finishes even when slow rendering skips frames', () => {
    expect(envelopePose(OPEN_DURATION + 0.5).complete).toBe(true);
    expect(envelopePose(OPEN_DURATION + 0.5).fill).toBe(1);
  });
});