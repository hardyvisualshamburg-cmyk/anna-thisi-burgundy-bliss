import { describe, expect, it } from 'vitest';
import { envelopePose, OPEN_DURATION, shardPose } from './timeline';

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
describe('No paper intersections', () => {
  it('only slides the card out after the flap lies flat on the table', () => {
    expect(envelopePose(2.25).drape).toBe(1);
    expect(envelopePose(2.25).lift).toBe(0);
  });
  it('only lifts the card off the table once it has fully left the envelope', () => {
    expect(envelopePose(3.6).lift).toBe(1);
    expect(envelopePose(3.6).fill).toBe(0);
  });
});
describe('Physical wax shards', () => {
  it('come to rest on a surface instead of floating', () => {
    for (const side of [-1, 1]) {
      const a = shardPose(4, side), b = shardPose(4.5, side);
      expect(a.vz).toBe(0);
      expect(Math.abs(a.z - b.z)).toBeLessThan(1e-6);
    }
  });
});
