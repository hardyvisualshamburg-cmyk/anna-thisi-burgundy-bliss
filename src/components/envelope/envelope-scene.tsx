import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';
import { cameraPose, envelopePose, SEAL_BREAK, shardPose } from './timeline';
import { cardMaps, paperMaps, waxMaps, woodMaps } from './paper-textures';

// RGB companions of the CSS palette: WebGL consumes linear/sRGB colors, not OKLCH.
function palette() {
  const css = getComputedStyle(document.documentElement);
  const value = (name: string) => css.getPropertyValue(`--scene-${name}`).trim();
  return { paper: value('paper'), lining: value('lining'), wax: value('wax'), cream: value('cream'), ink: value('ink'), warm: value('warm'), cool: value('cool'), table: value('table'), fog: value('fog') };
}
type Palette = ReturnType<typeof palette>;

function paperTriangle() {
  const g = new THREE.BufferGeometry();
  const pos: number[] = [], uv: number[] = [], indices: number[] = [];
  const n = 28;
  for (let row = 0; row <= n; row++) {
    const v = row / n;
    for (let col = 0; col <= n; col++) {
      const u = col / n;
      const x = (u - 0.5) * 4.4 * (1 - v), y = -v * 1.76;
      pos.push(x, y, 0);
      uv.push(x / 2, y / 2); // world-scaled UVs: one paper tile = 2 units
    }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = y * (n + 1) + x, b = a + n + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices); g.computeVertexNormals();
  return g;
}

function triangle(points: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const uv: number[] = [];
  for (let i = 0; i < points.length; i += 3) uv.push(points[i]! / 2, points[i + 1]! / 2);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}

function waxHalf(side: number) {
  const g = new THREE.CylinderGeometry(0.31, 0.33, 0.09, 48, 1, false, side < 0 ? Math.PI : 0, Math.PI);
  g.rotateX(Math.PI / 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x);
    const z = p.getZ(i), edge = z < 0 ? 1 : 0.55; // pressed puddle spreads at the base
    const irregularity = 1 + edge * (0.05 * Math.sin(a * 3 + 1.3) + 0.03 * Math.sin(a * 5 + 0.4) + 0.012 * Math.cos(a * 13));
    p.setXYZ(i, x * irregularity, y * irregularity, p.getZ(i));
  }
  g.computeVertexNormals(); return g;
}

function scaleUV<T extends THREE.BufferGeometry>(g: T, sx: number, sy: number) {
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  return g;
}

function textures(colors: Palette, aniso: number) {
  const paper = paperMaps(aniso), wood = woodMaps(aniso), wax = waxMaps(aniso), card = cardMaps(colors, aniso);
  Object.values(wood).forEach(t => t.repeat.set(26, 26));
  void document.fonts.ready.then(() => { card.draw(); wax.draw(); });
  const all = [...Object.values(paper), ...Object.values(wood), wax.capAlbedo, wax.capNormal, wax.sideNormal, wax.fractureNormal, card.albedo, card.normal, card.orm];
  return { paper, wood, wax, card, dispose: () => all.forEach(t => t.dispose()) };
}

// Paper layers sit flush, bottom to top, so no gaps show and nothing intersects.
const LINING_Z = -0.051, CARD_Z = -0.046, POCKET_Z = -0.04, FLAP_Z = -0.026, SEAL_Z = FLAP_Z + 0.047;

function Scene({ playing, onReveal, colors, ready }: { playing: boolean; onReveal: () => void; colors: Palette; ready: () => void }) {
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), card = useRef<THREE.Mesh>(null), seal = useRef<THREE.Group>(null);
  const leftSeal = useRef<THREE.Group>(null), rightSeal = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null), finished = useRef(false), first = useRef(true), slow = useRef(0);
  const { size, camera, invalidate, setDpr, pointer, gl } = useThree();
  const offset = useRef({ x: 0, y: 0 });
  const uniforms = useMemo(() => ({ angle: { value: 0 }, curl: { value: 0 }, drape: { value: 0 }, cardBend: { value: 0 }, cardShift: { value: 0 } }), []);
  const maps = useMemo(() => textures(colors, Math.min(8, gl.capabilities.getMaxAnisotropy())), [colors, gl]);
  const fogScale = Math.max(1, 0.86 / (size.width / size.height));
  const flapGeometry = useMemo(paperTriangle, []);
  const wax = useMemo(() => [waxHalf(-1), waxHalf(1)] as const, []);
  const shells = useMemo(() => ({ box: scaleUV(new THREE.BoxGeometry(4.4, 3, 0.055), 2.2, 1.5), lining: scaleUV(new THREE.PlaneGeometry(4.3, 2.9), 2.15, 1.45) }), []);
  const paperProps = useMemo(() => ({ map: maps.paper.albedo, normalMap: maps.paper.normal, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: maps.paper.rough, roughness: 1, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color(colors.warm) }), [maps, colors]);
  const mats = useMemo(() => {
    const waxBase = { color: colors.wax, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.28, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(colors.cool) };
    return {
      paper: new THREE.MeshPhysicalMaterial({ ...paperProps, color: colors.paper, side: THREE.DoubleSide }),
      lining: new THREE.MeshPhysicalMaterial({ ...paperProps, color: colors.lining }),
      cap: new THREE.MeshPhysicalMaterial({ ...waxBase, map: maps.wax.capAlbedo, normalMap: maps.wax.capNormal, roughness: 0.32 }),
      waxSide: new THREE.MeshPhysicalMaterial({ ...waxBase, normalMap: maps.wax.sideNormal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.38, side: THREE.DoubleSide }),
      fracture: new THREE.MeshPhysicalMaterial({ ...waxBase, normalMap: maps.wax.fractureNormal, roughness: 0.6, clearcoat: 0, side: THREE.DoubleSide }),
      table: new THREE.MeshStandardMaterial({ color: colors.table, map: maps.wood.albedo, normalMap: maps.wood.normal, normalScale: new THREE.Vector2(0.18, 0.18), roughnessMap: maps.wood.rough, roughness: 1 }),
    };
  }, [colors, maps, paperProps]);
  const pockets = useMemo(() => [
    triangle([-2.2,1.5,0, -2.2,-1.5,0, 0,-0.15,0]),
    triangle([2.2,1.5,0, 0,-0.15,0, 2.2,-1.5,0]),
    triangle([-2.2,-1.5,0, 2.2,-1.5,0, 0,0.06,0]),
  ], []);
  const flapMaterial = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ ...paperProps, color: colors.paper, side: THREE.DoubleSide });
    m.onBeforeCompile = shader => {
      shader.uniforms['paperAngle'] = uniforms.angle; shader.uniforms['paperCurl'] = uniforms.curl; shader.uniforms['paperDrape'] = uniforms.drape;
      shader.vertexShader = `uniform float paperAngle; uniform float paperCurl; uniform float paperDrape;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `
        float d = -position.y;
        float a = paperAngle + paperCurl * sin(d / 1.76 * 3.14159265);
        float da = paperCurl * cos(d / 1.76 * 3.14159265) * 3.14159265 / 1.76;
        vec3 objectNormal = normalize(vec3(0., sin(a) + d*cos(a)*da, cos(a)-d*sin(a)*da));
      `).replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, -d*cos(a), d*sin(a) - paperDrape*(0.026 + smoothstep(0., 0.35, d)*0.054));`);
    };
    return m;
  }, [colors, paperProps, uniforms]);
  const cardMaterial = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ map: maps.card.albedo, normalMap: maps.card.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: maps.card.orm, metalnessMap: maps.card.orm, roughness: 1, metalness: 1, side: THREE.DoubleSide });
    m.onBeforeCompile = shader => {
      shader.uniforms['cardBend'] = uniforms.cardBend; shader.uniforms['cardShift'] = uniforms.cardShift;
      shader.vertexShader = `uniform float cardBend; uniform float cardShift;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', 'float outY = max(0., position.y + cardShift - 1.5); vec3 objectNormal = normalize(vec3(0., -2.*cardBend*outY, 1.));')
        .replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.z += cardBend*outY*outY;');
    };
    return m;
  }, [maps, uniforms]);
  const flapDepth = useMemo(() => {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    m.onBeforeCompile = shader => {
      shader.uniforms['paperAngle'] = uniforms.angle; shader.uniforms['paperCurl'] = uniforms.curl; shader.uniforms['paperDrape'] = uniforms.drape;
      shader.vertexShader = `uniform float paperAngle; uniform float paperCurl; uniform float paperDrape;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', 'float d = -position.y; float a = paperAngle + paperCurl*sin(d/1.76*3.14159265); vec3 transformed = vec3(position.x, -d*cos(a), d*sin(a) - paperDrape*(0.026 + smoothstep(0., 0.35, d)*0.054));');
    };
    return m;
  }, [uniforms]);
  useEffect(() => {
    if (playing) { start.current = performance.now(); invalidate(); }
  }, [playing, invalidate]);
  useEffect(() => () => {
    maps.dispose(); flapMaterial.dispose(); flapDepth.dispose(); cardMaterial.dispose(); flapGeometry.dispose(); pockets.forEach(g => g.dispose()); wax.forEach(g => g.dispose());
    Object.values(mats).forEach(m => m.dispose()); shells.box.dispose(); shells.lining.dispose();
  }, [maps, mats, shells, flapMaterial, flapDepth, cardMaterial, flapGeometry, pockets, wax]);

  useFrame((_, delta) => {
    if (first.current) { first.current = false; requestAnimationFrame(ready); }
    // Dev-only: window.__envT freezes the timeline at a given second for screenshot checks.
    const frozen = import.meta.env.DEV ? (window as { __envT?: number }).__envT : undefined;
    const t = frozen ?? (start.current === null ? 0 : (performance.now() - start.current) / 1000);
    const p = envelopePose(t);
    const r = root.current, b = body.current, c = card.current, s = seal.current;
    if (!r || !b || !c || !s) return;
    const cam = cameraPose(t, size.width / size.height);
    const k = 1 - Math.exp(-6 * Math.min(delta, 0.05));
    const o = offset.current, ox = playing ? 0 : pointer.x * 0.55, oy = playing ? 0 : pointer.y * 0.35;
    o.x += (ox - o.x) * k; o.y += (oy - o.y) * k;
    camera.position.set(cam.position[0] + o.x * cam.distanceFactor, cam.position[1] + o.y * cam.distanceFactor, cam.position[2]);
    camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
    b.position.z = -p.press * 0.03;
    uniforms.angle.value = p.flap; uniforms.curl.value = p.curl; uniforms.drape.value = p.drape;
    // Card stays flat and below the pockets while inside; only the part already out of the envelope may curve.
    uniforms.cardShift.value = 2.9 * p.lift;
    uniforms.cardBend.value = Math.sin(p.lift * Math.PI) * 0.05 * (1 - p.fill);
    c.position.set(0, 2.9 * p.lift, CARD_Z + p.fill * 2.4);
    c.scale.setScalar(1 + p.fill * 0.12); c.rotation.z = 0;
    s.scale.setScalar(1 - p.press * 0.08);
    [leftSeal.current, rightSeal.current].forEach((half, i) => {
      if (!half) return;
      const sh = shardPose(playing || frozen !== undefined ? t - SEAL_BREAK : 0, i === 0 ? -1 : 1);
      half.position.set(sh.x, sh.y, sh.z); half.rotation.set(sh.rx, sh.ry, sh.rz);
    });
    if (playing && delta > 0.05 && ++slow.current === 12) setDpr(0.8);
    if (p.complete && !finished.current) { finished.current = true; onReveal(); }
    if (frozen !== undefined || (playing && !finished.current) || Math.abs(o.x - ox) + Math.abs(o.y - oy) > 0.0005) invalidate();
  });

  return <>
    <color attach="background" args={[colors.fog]} />
    <fog attach="fog" args={[colors.fog, 9 * fogScale, 24 * fogScale]} />
    <ambientLight intensity={0.55} color={colors.warm} />
    <spotLight position={[-4.5, 7.5, 3.5]} angle={0.6} penumbra={0.85} decay={0} intensity={2.4} color={colors.warm} castShadow shadow-radius={8} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.01} />
    <directionalLight position={[5, 3, -2]} intensity={0.45} color={colors.cool} />
    <Environment resolution={64} frames={1}>
      <Lightformer intensity={2} position={[-3, 5, 4]} scale={[4, 6, 1]} color={colors.warm} />
      <Lightformer intensity={1} position={[4, 2, -3]} scale={[2, 5, 1]} color={colors.cool} />
    </Environment>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={mats.table}><planeGeometry args={[60, 60]} /></mesh>
    <group ref={root} position={[0, 0.11, 0]} rotation-x={-Math.PI / 2}>
      <mesh ref={card} material={cardMaterial} castShadow receiveShadow><planeGeometry args={[4.02, 2.7, 14, 24]} /></mesh>
      <group ref={body}>
        <mesh geometry={shells.box} material={mats.paper} position={[0, 0, -0.08]} receiveShadow />
        <mesh geometry={shells.lining} material={mats.lining} position={[0, 0, LINING_Z]} receiveShadow />
        {pockets.map((geometry, i) => <mesh key={i} geometry={geometry} material={mats.paper} position={[0, 0, POCKET_Z + i * 0.004]} castShadow receiveShadow />)}
        <mesh geometry={flapGeometry} material={flapMaterial} customDepthMaterial={flapDepth} position={[0, 1.5, FLAP_Z]} castShadow receiveShadow frustumCulled={false} />
        <group ref={seal} position={[0, -0.18, SEAL_Z]}>
          {[-1, 1].map((side, i) => <group key={side} ref={i === 0 ? leftSeal : rightSeal}>
            <mesh geometry={wax[side < 0 ? 0 : 1]} material={[mats.waxSide, mats.cap, mats.waxSide]} castShadow receiveShadow />
            <mesh material={mats.fracture} rotation-y={Math.PI / 2}><planeGeometry args={[0.09, 0.64]} /></mesh>
          </group>)}
        </group>
      </group>
    </group>
  </>;
}

export default function EnvelopeScene({ playing, onOpen, onReveal }: { playing: boolean; onOpen: () => void; onReveal: () => void }) {
  const [colors, setColors] = useState<Palette | null>(null);
  const [isReady, setReady] = useState(false);
  useEffect(() => { setColors(palette()); }, []);
  return <div className="absolute inset-0" data-scene-ready={isReady ? '' : undefined}>
    {colors && <Canvas shadows frameloop="demand" dpr={[0.8, 1.5]} camera={{ position: [0, 0, 8.5], fov: 40, near: 0.1, far: 30 }} gl={{ alpha: false, antialias: true, powerPreference: 'low-power' }} onPointerMove={() => {}}>
      <Scene playing={playing} onReveal={onReveal} colors={colors} ready={() => setReady(true)} />
      <PointerInvalidation />
    </Canvas>}
    <Button variant="ghost" disabled={playing} aria-label="Umschlag öffnen" onClick={onOpen} className="absolute left-1/2 top-1/2 h-[min(55vw,340px)] w-[min(88vw,520px)] -translate-x-1/2 -translate-y-1/2 bg-transparent hover:bg-transparent active:bg-transparent touch-none" />
  </div>;
}
function PointerInvalidation() {
  const { gl, invalidate, pointer } = useThree();
  useEffect(() => {
    const element = gl.domElement.parentElement;
    if (!element) return;
    const move = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
      invalidate();
    };
    element.addEventListener('pointermove', move);
    return () => element.removeEventListener('pointermove', move);
  }, [gl, invalidate, pointer]);
  return null;
}