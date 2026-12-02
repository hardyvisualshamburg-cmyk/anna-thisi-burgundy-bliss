import * as THREE from 'three';

/** Procedural surface maps (paper fibres, cotton card, wood, wax). Generated once on the client: no image downloads. */
type Rand = () => number;
function seeded(seed: number): Rand {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const smoothstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function canvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctx2d(c: HTMLCanvasElement) {
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) throw new Error('2D canvas unavailable');
  return x;
}

/** Tileable multi-octave value noise in [0, 1]. stretchX < 1 elongates features along x. */
function fbm(w: number, h: number, base: number, octaves: number, rand: Rand, stretchX = 1) {
  const out = new Float32Array(w * h);
  let amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    const cx = Math.max(1, Math.round(base * stretchX * 2 ** o)), cy = Math.round(base * 2 ** o);
    const lattice = Float32Array.from({ length: cx * cy }, rand);
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * cy, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      const r0 = (y0 % cy) * cx, r1 = ((y0 + 1) % cy) * cx;
      for (let x = 0; x < w; x++) {
        const fx = (x / w) * cx, x0 = Math.floor(fx) % cx, tx = fx - Math.floor(fx), sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % cx;
        const a = lattice[r0 + x0]! + (lattice[r0 + x1]! - lattice[r0 + x0]!) * sx;
        const b = lattice[r1 + x0]! + (lattice[r1 + x1]! - lattice[r1 + x0]!) * sx;
        const i = y * w + x;
        out[i] = out[i]! + (a + (b - a) * sy) * amp;
      }
    }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] = out[i]! / total;
  return out;
}

function grayCanvas(values: Float32Array, w: number, h: number, map: (v: number, i: number) => number, target = canvas(w, h)) {
  const x = ctx2d(target), img = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const g = Math.max(0, Math.min(255, map(values[i]!, i) * 255));
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = g; img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return target;
}
function readHeight(c: HTMLCanvasElement) {
  const d = ctx2d(c).getImageData(0, 0, c.width, c.height).data, out = new Float32Array(c.width * c.height);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4]! / 255;
  return out;
}
/** Height field -> tangent-space normal map (OpenGL convention, v up). */
function normalCanvas(h: Float32Array, w: number, hh: number, strength: number, wrap: boolean, target = canvas(w, hh)) {
  const x = ctx2d(target), img = x.createImageData(w, hh), d = img.data;
  const at = (px: number, py: number) => {
    if (wrap) { px = (px + w) % w; py = (py + hh) % hh; } else { px = Math.max(0, Math.min(w - 1, px)); py = Math.max(0, Math.min(hh - 1, py)); }
    return h[py * w + px]!;
  };
  for (let py = 0; py < hh; py++) for (let px = 0; px < w; px++) {
    const nx = -(at(px + 1, py) - at(px - 1, py)) * strength, ny = (at(px, py + 1) - at(px, py - 1)) * strength;
    const l = Math.hypot(nx, ny, 1), i = (py * w + px) * 4;
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (0.5 / l + 0.5) * 255; d[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return target;
}
function texture(c: HTMLCanvasElement, aniso: number, color = false) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Laid paper: soft cloudy formation plus raised cellulose fibres. One tile = 2 world units. */
export function paperMaps(aniso: number) {
  const S = 512, rand = seeded(11);
  const cloud = fbm(S, S, 4, 5, rand);
  const c = grayCanvas(cloud, S, S, v => 0.4 + v * 0.2), x = ctx2d(c);
  x.lineCap = 'round';
  for (let i = 0; i < 1100; i++) {
    const px = rand() * S, py = rand() * S, a = rand() * Math.PI * 2, len = 5 + rand() * 26, bend = (rand() - 0.5) * 12;
    const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len, mx = (px + ex) / 2 + Math.sin(a) * bend, my = (py + ey) / 2 - Math.cos(a) * bend;
    x.strokeStyle = rand() < 0.6 ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.22)';
    x.lineWidth = 0.5 + rand();
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(mx + ox, my + oy, ex + ox, ey + oy); x.stroke();
    }
  }
  const height = readHeight(c);
  return {
    albedo: texture(grayCanvas(height, S, S, (v, i) => 0.84 + v * 0.16 + cloud[i]! * 0.08), aniso, true),
    normal: texture(normalCanvas(height, S, S, 3, true), aniso),
    rough: texture(grayCanvas(height, S, S, v => 0.98 - v * 0.3), aniso),
  };
}

/** Woven linen tablecloth: fine warp/weft threads with slub irregularity. Albedo multiplies the cloth colour. */
export function woodMaps(aniso: number) {
  const S = 512, rand = seeded(29), threads = 96;
  const slubX = fbm(S, S, 32, 2, rand, 1 / 16), slubY = fbm(S, S, 32, 2, rand, 16), cloud = fbm(S, S, 4, 4, rand);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    const u = x / S * threads, v = y / S * threads;
    const over = (Math.floor(u) + Math.floor(v)) % 2;
    const wx = Math.sin((u % 1) * Math.PI), wy = Math.sin((v % 1) * Math.PI);
    const weave = over ? wy * (0.6 + slubX[i]! * 0.6) : wx * (0.6 + slubY[i]! * 0.6);
    h[i] = weave * 0.7 + cloud[i]! * 0.1;
    alb[i] = 0.9 + weave * 0.035 + (slubX[i]! - 0.5) * 0.1 + (cloud[i]! - 0.5) * 0.06;
    rough[i] = 0.92 - weave * 0.06;
  }
  return {
    albedo: texture(grayCanvas(alb, S, S, v => v), aniso, true),
    normal: texture(normalCanvas(h, S, S, 2.5, true), aniso),
    rough: texture(grayCanvas(rough, S, S, v => v), aniso),
  };
}

/** Wax: stamped cap (rim lip, recessed field, raised monogram), rippled sides and a rough fracture face. */
export function waxMaps(aniso: number) {
  const S = 512, rand = seeded(47);
  const noise = fbm(S, S, 8, 4, rand), fracture = fbm(256, 256, 16, 4, rand);
  const capAlbedoCanvas = canvas(S, S), capNormalCanvas = canvas(S, S);
  const capAlbedo = texture(capAlbedoCanvas, aniso, true), capNormal = texture(capNormalCanvas, aniso);
  const draw = () => {
    const letters = canvas(S, S), lx = ctx2d(letters);
    lx.fillStyle = '#000'; lx.fillRect(0, 0, S, S);
    lx.translate(S / 2, S / 2); lx.rotate(-Math.PI / 2); // cylinder cap UVs are rotated a quarter turn
    lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillStyle = '#fff';
    lx.font = `italic 500 ${Math.round(S * 0.24)}px "Cormorant Garamond", serif`; lx.fillText('A', -S * 0.11, -S * 0.02); lx.fillText('M', S * 0.11, S * 0.04);
    lx.font = `${Math.round(S * 0.11)}px "Cormorant Garamond", serif`; lx.fillText('&', 0, S * 0.01);
    lx.strokeStyle = '#fff'; lx.lineWidth = S * 0.008; lx.beginPath(); lx.arc(0, 0, S * 0.3, 0, Math.PI * 2); lx.stroke();
    lx.lineWidth = S * 0.004; lx.beginPath(); lx.arc(0, 0, S * 0.27, 0, Math.PI * 2); lx.stroke();
    for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2; lx.beginPath(); lx.arc(Math.cos(a) * S * 0.285, Math.sin(a) * S * 0.285, S * 0.005, 0, Math.PI * 2); lx.fill(); }
    const small = canvas(S / 8, S / 8), sx = ctx2d(small);
    sx.drawImage(letters, 0, 0, S / 8, S / 8);
    const soft = canvas(S, S), so = ctx2d(soft);
    so.imageSmoothingQuality = 'high'; so.drawImage(small, 0, 0, S, S);
    const sharp = readHeight(letters), blur = readHeight(soft);
    const h = new Float32Array(S * S), alb = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, r = Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2);
      const field = 1 - smoothstep(0.64, 0.7, r), rim = smoothstep(0.66, 0.76, r) * (1 - smoothstep(0.86, 1, r));
      const letter = (sharp[i]! * 0.55 + blur[i]! * 0.45) * field;
      h[i] = noise[i]! * 0.14 + rim * 0.55 - field * 0.18 + letter * 0.6;
      alb[i] = 0.86 + noise[i]! * 0.06 + rim * 0.08 + letter * 0.1 - field * 0.06;
    }
    grayCanvas(alb, S, S, v => v, capAlbedoCanvas);
    normalCanvas(h, S, S, 7, false, capNormalCanvas);
    capAlbedo.needsUpdate = true; capNormal.needsUpdate = true;
  };
  draw();
  return {
    capAlbedo, capNormal,
    sideNormal: texture(normalCanvas(noise, S, S, 4, true), aniso),
    fractureNormal: texture(normalCanvas(fracture, 256, 256, 12, true), aniso),
    draw,
  };
}

type CardColors = { cream: string; lining: string; ink: string; wax: string };
/** Cotton card with letterpressed type and gold-foil names (metalness in B, roughness in G). */
export function cardMaps(colors: CardColors, aniso: number) {
  const W = 1024, H = 704, rand = seeded(83);
  const cotton = fbm(W, H, 6, 5, rand);
  const mottle = grayCanvas(cotton, W, H, v => 0.9 + v * 0.1), relief = grayCanvas(cotton, W, H, v => 0.45 + v * 0.12);
  const albedoCanvas = canvas(W, H), normalTarget = canvas(W, H), ormCanvas = canvas(W, H), heightCanvas = canvas(W, H);
  const albedo = texture(albedoCanvas, aniso, true), normal = texture(normalTarget, aniso), orm = texture(ormCanvas, aniso);
  [albedo, normal, orm].forEach(t => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; });
  const type = (c: CanvasRenderingContext2D, fill: { label: string; names: string; date: string }, dx = 0, dy = 0) => {
    c.textAlign = 'center';
    c.strokeStyle = fill.label; c.lineWidth = 1.5; c.strokeRect(24 + dx, 24 + dy, 976, H - 48);
    c.fillStyle = fill.label; c.font = '24px Jost, sans-serif'; c.fillText('S A V E   T H E   D A T E', 512 + dx, 180 + dy);
    c.fillStyle = fill.names; c.font = '84px "Pinyon Script", cursive'; c.fillText('Anna-Lena & Matthias', 512 + dx, 368 + dy);
    c.fillStyle = fill.date; c.font = '42px "Cormorant Garamond", serif'; c.fillText('25 · 06 · 2027', 512 + dx, 474 + dy);
  };
  const draw = () => {
    const a = ctx2d(albedoCanvas);
    a.globalCompositeOperation = 'source-over'; a.fillStyle = colors.cream; a.fillRect(0, 0, W, H);
    a.globalCompositeOperation = 'multiply'; a.drawImage(mottle, 0, 0);
    a.globalCompositeOperation = 'source-over';
    type(a, { label: colors.lining, names: colors.wax, date: colors.ink });
    const h = ctx2d(heightCanvas);
    h.drawImage(relief, 0, 0);
    for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]] as const) type(h, { label: 'rgba(0,0,0,0.18)', names: 'rgba(0,0,0,0.18)', date: 'rgba(0,0,0,0.18)' }, dx, dy);
    type(h, { label: '#000', names: '#000', date: '#000' });
    normalCanvas(readHeight(heightCanvas), W, H, 2.2, false, normalTarget);
    const o = ctx2d(ormCanvas);
    o.fillStyle = 'rgb(0,224,0)'; o.fillRect(0, 0, W, H);
    type(o, { label: 'rgb(0,224,0)', names: 'rgb(0,120,150)', date: 'rgb(0,224,0)' });
    albedo.needsUpdate = normal.needsUpdate = orm.needsUpdate = true;
  };
  draw();
  return { albedo, normal, orm, draw };
}
