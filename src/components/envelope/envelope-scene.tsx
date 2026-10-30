import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';
import { cameraPose, envelopePose, SEAL_BREAK, shardPose } from './timeline';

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
      pos.push((u - 0.5) * 4.4 * (1 - v), -v * 1.76, 0);
      uv.push(u, v);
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
  g.computeVertexNormals(); return g;
}

function waxHalf(side: number) {
  const g = new THREE.CylinderGeometry(0.31, 0.33, 0.09, 48, 1, false, side < 0 ? Math.PI : 0, Math.PI);
  g.rotateX(Math.PI / 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x);
    const irregularity = 1 + 0.023 * Math.sin(a * 7) + 0.014 * Math.cos(a * 11);
    p.setXYZ(i, x * irregularity, y * irregularity, p.getZ(i));
  }
  g.computeVertexNormals(); return g;
}

function textures(colors: Palette) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const v = 180 + ((x * 71 + y * 127 + x * y * 13) % 65);
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 1, 1);
    }
  }
  const grain = new THREE.CanvasTexture(canvas);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(5, 4);
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 1024; cardCanvas.height = 700;
  const c = cardCanvas.getContext('2d');
  const draw = () => {
    if (!c) return;
    c.fillStyle = colors.cream; c.fillRect(0, 0, 1024, 700);
    c.strokeStyle = colors.lining; c.lineWidth = 1.5; c.strokeRect(24, 24, 976, 652);
    c.textAlign = 'center'; c.fillStyle = colors.lining;
    c.font = '24px Jost'; c.fillText('SAVE THE DATE', 512, 180);
    c.fillStyle = colors.ink; c.font = '100px Pinyon Script'; c.fillText('Anna & Thisi', 512, 365);
    c.font = '40px Cormorant Garamond'; c.fillText('04 · 09 · 2027', 512, 470);
  };
  draw();
  const card = new THREE.CanvasTexture(cardCanvas); card.colorSpace = THREE.SRGBColorSpace;
  const sealCanvas = document.createElement('canvas'); sealCanvas.width = sealCanvas.height = 256;
  const sealCtx = sealCanvas.getContext('2d');
  const label = new THREE.CanvasTexture(sealCanvas); label.colorSpace = THREE.SRGBColorSpace;
  const drawLabel = () => {
    if (!sealCtx) return;
    sealCtx.clearRect(0, 0, 256, 256);
    sealCtx.textAlign = 'center'; sealCtx.textBaseline = 'middle'; sealCtx.font = '92px Pinyon Script';
    sealCtx.fillStyle = colors.cream; sealCtx.fillText('A&T', 128, 133);
    sealCtx.fillStyle = colors.ink; sealCtx.fillText('A&T', 128, 130);
    label.needsUpdate = true;
  };
  drawLabel();
  void document.fonts.ready.then(() => { draw(); drawLabel(); card.needsUpdate = true; });
  const table = grain.clone(); table.repeat.set(26, 26); table.needsUpdate = true;
  return { grain, card, label, table };
}

function Scene({ playing, onReveal, colors, ready }: { playing: boolean; onReveal: () => void; colors: Palette; ready: () => void }) {
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), card = useRef<THREE.Mesh>(null), seal = useRef<THREE.Group>(null);
  const leftSeal = useRef<THREE.Group>(null), rightSeal = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null), finished = useRef(false), first = useRef(true), slow = useRef(0);
  const { size, camera, invalidate, setDpr, pointer } = useThree();
  const offset = useRef({ x: 0, y: 0 });
  const uniforms = useMemo(() => ({ angle: { value: 0 }, curl: { value: 0 }, drape: { value: 0 }, cardBend: { value: 0 } }), []);
  const maps = useMemo(() => textures(colors), [colors]);
  const fogScale = Math.max(1, 0.86 / (size.width / size.height));
  const flapGeometry = useMemo(paperTriangle, []);
  const wax = useMemo(() => [waxHalf(-1), waxHalf(1)] as const, []);
  const pockets = useMemo(() => [
    triangle([-2.2,1.5,0, -2.2,-1.5,0, 0,-0.15,0]),
    triangle([2.2,1.5,0, 0,-0.15,0, 2.2,-1.5,0]),
    triangle([-2.2,-1.5,0, 2.2,-1.5,0, 0,0.06,0]),
  ], []);
  const flapMaterial = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: colors.paper, roughness: 0.72, side: THREE.DoubleSide, bumpMap: maps.grain, bumpScale: 0.009 });
    m.onBeforeCompile = shader => {
      shader.uniforms['paperAngle'] = uniforms.angle; shader.uniforms['paperCurl'] = uniforms.curl; shader.uniforms['paperDrape'] = uniforms.drape;
      shader.vertexShader = `uniform float paperAngle; uniform float paperCurl; uniform float paperDrape;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `
        float d = -position.y;
        float a = paperAngle + paperCurl * sin(d / 1.76 * 3.14159265);
        float da = paperCurl * cos(d / 1.76 * 3.14159265) * 3.14159265 / 1.76;
        vec3 objectNormal = normalize(vec3(0., sin(a) + d*cos(a)*da, cos(a)-d*sin(a)*da));
      `).replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, -d*cos(a), d*sin(a) - paperDrape*smoothstep(0., 0.35, d)*0.255);`);
    };
    return m;
  }, [colors, maps, uniforms]);
  const cardMaterial = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ map: maps.card, roughness: 0.85, side: THREE.DoubleSide, bumpMap: maps.grain, bumpScale: 0.004 });
    m.onBeforeCompile = shader => {
      shader.uniforms['cardBend'] = uniforms.cardBend;
      shader.vertexShader = `uniform float cardBend;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(0., -cardBend*cos(position.y*1.1)*1.1, 1.));')
        .replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.z += cardBend*sin(position.y*1.1);');
    };
    return m;
  }, [maps, uniforms]);
  const flapDepth = useMemo(() => {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    m.onBeforeCompile = shader => {
      shader.uniforms['paperAngle'] = uniforms.angle; shader.uniforms['paperCurl'] = uniforms.curl; shader.uniforms['paperDrape'] = uniforms.drape;
      shader.vertexShader = `uniform float paperAngle; uniform float paperCurl; uniform float paperDrape;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', 'float d = -position.y; float a = paperAngle + paperCurl*sin(d/1.76*3.14159265); vec3 transformed = vec3(position.x, -d*cos(a), d*sin(a) - paperDrape*smoothstep(0., 0.35, d)*0.255);');
    };
    return m;
  }, [uniforms]);
  useEffect(() => {
    if (playing) { start.current = performance.now(); invalidate(); }
  }, [playing, invalidate]);
  useEffect(() => () => {
    maps.grain.dispose(); maps.card.dispose(); maps.label.dispose(); maps.table.dispose(); flapMaterial.dispose(); flapDepth.dispose(); cardMaterial.dispose(); flapGeometry.dispose(); pockets.forEach(g => g.dispose()); wax.forEach(g => g.dispose());
  }, [maps, flapMaterial, flapDepth, cardMaterial, flapGeometry, pockets, wax]);

  useFrame((_, delta) => {
    if (first.current) { first.current = false; requestAnimationFrame(ready); }
    const t = start.current === null ? 0 : (performance.now() - start.current) / 1000;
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
    uniforms.cardBend.value = Math.sin(p.lift * Math.PI) * 0.17 * (1 - p.fill);
    c.position.set(0, 2.9 * p.lift, 0.025 + p.fill * 2.4 + Math.sin(p.lift * Math.PI) * 0.04);
    c.scale.setScalar(1 + p.fill * 0.12); c.rotation.z = Math.sin(p.lift * Math.PI) * -0.03 * (1 - p.fill);
    s.scale.setScalar(1 - p.press * 0.08);
    [leftSeal.current, rightSeal.current].forEach((half, i) => {
      if (!half) return;
      const sh = shardPose(playing ? t - SEAL_BREAK : 0, i === 0 ? -1 : 1);
      half.position.set(sh.x, sh.y, sh.z); half.rotation.set(sh.rx, sh.ry, sh.rz);
    });
    if (playing && delta > 0.05 && ++slow.current === 12) setDpr(0.8);
    if (p.complete && !finished.current) { finished.current = true; onReveal(); }
    if ((playing && !finished.current) || Math.abs(o.x - ox) + Math.abs(o.y - oy) > 0.0005) invalidate();
  });

  return <>
    <color attach="background" args={[colors.fog]} />
    <fog attach="fog" args={[colors.fog, 7 * fogScale, 19 * fogScale]} />
    <ambientLight intensity={0.45} />
    <spotLight position={[-3, 9, 4]} angle={0.6} penumbra={0.85} decay={0} intensity={3.4} color={colors.warm} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.01} />
    <directionalLight position={[5, 3, -2]} intensity={0.7} color={colors.cool} />
    <Environment resolution={64} frames={1}>
      <Lightformer intensity={2} position={[-3, 5, 4]} scale={[4, 6, 1]} color={colors.warm} />
      <Lightformer intensity={1} position={[4, 2, -3]} scale={[2, 5, 1]} color={colors.cool} />
    </Environment>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color={colors.table} roughness={0.95} map={maps.table} bumpMap={maps.table} bumpScale={0.02} /></mesh>
    <group ref={root} position={[0, 0.11, 0]} rotation-x={-Math.PI / 2}>
      <mesh ref={card} material={cardMaterial} castShadow receiveShadow><planeGeometry args={[4.02, 2.7, 14, 24]} /></mesh>
      <group ref={body}>
        <mesh position={[0, 0, -0.08]} receiveShadow><boxGeometry args={[4.4, 3, 0.055]} /><meshStandardMaterial color={colors.paper} roughness={0.85} bumpMap={maps.grain} bumpScale={0.012} /></mesh>
        <mesh position={[0, 0, -0.049]} receiveShadow><planeGeometry args={[4.3, 2.9]} /><meshStandardMaterial color={colors.lining} roughness={0.9} /></mesh>
        {pockets.map((geometry, i) => <mesh key={i} geometry={geometry} position={[0, 0, 0.09 + i * 0.008]} castShadow receiveShadow><meshStandardMaterial color={colors.paper} roughness={0.8} side={THREE.DoubleSide} bumpMap={maps.grain} bumpScale={0.012} /></mesh>)}
        <mesh geometry={flapGeometry} material={flapMaterial} customDepthMaterial={flapDepth} position={[0, 1.5, 0.16]} castShadow receiveShadow frustumCulled={false} />
        <group ref={seal} position={[0, -0.18, 0.23]}>
          {[-1, 1].map((side, i) => <group key={side} ref={i === 0 ? leftSeal : rightSeal}>
            <mesh geometry={wax[side < 0 ? 0 : 1]} castShadow receiveShadow><meshPhysicalMaterial color={colors.wax} roughness={0.3} metalness={0.28} clearcoat={0.5} clearcoatRoughness={0.35} bumpMap={maps.grain} bumpScale={0.018} /></mesh>
          </group>)}
          <mesh position={[0, 0, 0.052]}><torusGeometry args={[0.235, 0.009, 6, 48]} /><meshStandardMaterial color={colors.wax} metalness={0.5} roughness={0.35} transparent opacity={playing ? 0 : 1} /></mesh>
          <mesh position={[0, 0, 0.058]} visible={!playing}><planeGeometry args={[0.44, 0.44]} /><meshStandardMaterial map={maps.label} transparent roughness={0.6} depthWrite={false} /></mesh>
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