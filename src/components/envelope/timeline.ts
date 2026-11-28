export const OPEN_DURATION = 4.9;
export const SEAL_BREAK = 0.5;
export type Vec3 = [number, number, number];

export function smooth(a: number, b: number, t: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function envelopePose(t: number) {
  const press = Math.sin(Math.PI * smooth(0, 0.65, t));
  const unfold = smooth(0.6, 2.05, t);
  const lift = smooth(2.25, 3.6, t);
  const fill = smooth(3.5, OPEN_DURATION, t);
  // Damped spring after the flap lands: paper overshoots and settles.
  const settle = t > 2.05 ? Math.sin((t - 2.05) * 9) * Math.exp(-(t - 2.05) * 5) * 0.045 : 0;
  return {
    press, unfold, lift, fill,
    flap: unfold * Math.PI + settle,
    curl: Math.sin(unfold * Math.PI) * 0.65,
    drape: smooth(1.45, 2.2, t),
    sealRelease: smooth(0.5, 1.35, t),
    complete: t >= OPEN_DURATION,
  };
}

const G = 7;
/** Ballistic wax shard (seal-local frame, z = up), integrated at a fixed step so skipped frames give identical results. */
export function shardPose(tau: number, side: number) {
  let x = 0, y = 0, z = 0, vx = side * 1.25, vy = -0.7 + side * 0.15, vz = 1.7;
  let rx = 0, ry = 0, rz = 0, wx = side * 5, wy = side * 7, wz = side * 3;
  const dt = 1 / 240, steps = Math.min(Math.floor(Math.max(0, tau) / dt), 1440);
  for (let i = 0; i < steps; i++) {
    vz -= G * dt;
    x += vx * dt; y += vy * dt; z += vz * dt;
    rx += wx * dt; ry += wy * dt; rz += wz * dt;
    const onEnvelope = Math.abs(x) < 2.2 && Math.abs(y - 0.18) < 1.5;
    const floor = onEnvelope ? -0.016 : -0.084; // resting on the pockets / on the table
    if (z <= floor) {
      z = floor;
      if (vz < 0) { vz = -vz * 0.32; vx *= 0.6; vy *= 0.6; wx *= 0.4; wy *= 0.4; wz *= 0.5; }
      if (Math.abs(vz) < 0.3) {
        vz = 0;
        const f = Math.exp(-6 * dt);
        vx *= f; vy *= f; wx *= f; wy *= f; wz *= f;
        const k = Math.min(1, 12 * dt);
        rx += (Math.round(rx / Math.PI) * Math.PI - rx) * k;
        ry += (Math.round(ry / Math.PI) * Math.PI - ry) * k;
      }
    }
  }
  return { x, y, z, rx, ry, rz, vz };
}

// Camera keyframes in world space (table at y = 0).
const KEYS: [Vec3, Vec3][] = [
  [[0, 6.0, 5.2], [0, 0, -0.1]],
  [[0, 5.1, 4.2], [0, 0, -0.15]],
  [[1.1, 5.4, 4.5], [0, 0, -0.5]],
  [[0.4, 6.2, 2.5], [0, 0.25, -2.0]],
  [[0, 5.75, -2.2], [0, 2.43, -2.9]],
];
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export function cameraPose(t: number, aspect: number) {
  const blends = [smooth(0, 0.9, t), smooth(0.7, 2.1, t), smooth(2.1, 3.6, t), smooth(3.35, OPEN_DURATION, t)];
  let [pos, tgt] = KEYS[0]!;
  blends.forEach((k, i) => { const key = KEYS[i + 1]!; pos = lerp3(pos, key[0], k); tgt = lerp3(tgt, key[1], k); });
  const f = Math.max(1, 0.86 / aspect); // pull back on portrait screens so the envelope fits
  return { position: lerp3(tgt, pos, f), target: tgt, distanceFactor: f };
}
