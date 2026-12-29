"use client";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BLOCK, HIGHWAY, LAKE, cityWalls, night, range, seeded, streets } from "./shared";
import type { Progress } from "../TowerScene";

type Box = { x: number; y: number; z: number; w: number; h: number; d: number; r: number; tint: string };
const TINTS = ["#b9ab98", "#d6d0c6", "#8f9aa6", "#a99b8b", "#c9c2b7", "#6d7884", "#e0ddd6"];
const RINGS = [75, 115, 230]; // the city grows outwards in three waves

function layout() {
  const rnd = seeded(4242);
  const rings: Box[][] = [[], [], []];
  const add = (dist: number, box: Box) => rings[RINGS.findIndex((r) => dist < r)]?.push(box);
  for (let gx = -19; gx < 19; gx++) for (let gz = -19; gz < 19; gz++) {
    const cx = (gx + 0.5) * BLOCK, cz = (gz + 0.5) * BLOCK, dist = Math.hypot(cx, cz);
    const keep = rnd(), size = rnd(), tint = TINTS[Math.floor(rnd() * TINTS.length)];
    if (dist > 185 || dist < LAKE + 9 || (dist < 64 && cz > -14) || Math.abs(cx - HIGHWAY) < 9 || keep < 0.07) continue;
    const core = Math.max(Math.exp(-(((cx - 60) / 70) ** 2) - ((cz + 100) / 60) ** 2), 0.8 * Math.exp(-(((cx + 90) / 45) ** 2) - ((cz + 50) / 70) ** 2));
    const tall = size > 0.35 && dist > 58;
    const h = tall ? 4 + Math.pow(rnd(), 1.5) * (9 + 34 * core) : 1.6 + rnd() * 3;
    const w = 4.2 + rnd() * 2.8, d = 4.2 + rnd() * 2.8;
    const jx = (rnd() - 0.5) * 0.9, jz = (rnd() - 0.5) * 0.9;
    const put = (bw: number, bd: number, y: number, bh: number, ox = 0, oz = 0) => add(dist, { x: cx + jx + ox, y: y + bh / 2, z: cz + jz + oz, w: bw, h: bh, d: bd, r: 0, tint });
    if (!tall) { put(w + 0.8, d + 0.8, 0, h); if (size > 0.18) put(w * 0.35, d * 0.3, h, 0.5, w * 0.15); continue; }
    put(w + 1.1, d + 1.1, 0, 1.3); // podium
    const s = rnd();
    if (s < 0.45) { put(w * 0.8, d * 0.8, 1.3, h); put(w * 0.5, d * 0.45, 1.3 + h, 0.7); }
    else if (s < 0.8) { put(w * 0.84, d * 0.84, 1.3, h * 0.55); put(w * 0.64, d * 0.64, 1.3 + h * 0.55, h * 0.3); put(w * 0.4, d * 0.4, 1.3 + h * 0.85, h * 0.17); }
    else { put(w * 0.42, d * 0.85, 1.3, h, -w * 0.24); put(w * 0.42, d * 0.85, 1.3, h * 0.86, w * 0.24); }
    if (h > 22) put(0.14, 0.14, 1.3 + h, 4 + rnd() * 3); // mast
  }
  // One very tall stepped tower on the skyline
  for (let i = 0; i < 15; i++) {
    const k = i / 15, w = 11 * Math.pow(1 - k, 1.15) + 0.9;
    for (let arm = 0; arm < 3; arm++) add(150, { x: 118, y: (92 * (i + 0.5)) / 15 , z: -104, w: w * (arm === i % 3 ? 0.86 : 1), h: 92 / 15 + 0.02, d: Math.max(0.8, w * 0.36), r: (arm * Math.PI) / 3, tint: "#97a4b1" });
  }
  add(150, { x: 118, y: 104, z: -104, w: 0.35, h: 26, d: 0.35, r: 0, tint: "#c6ced6" });
  return rings;
}

/** A date palm about 10 m tall: ringed trunk and drooping feathered fronds. */
function palmGeometry() {
  const paint = (g: THREE.BufferGeometry, c: string) => {
    const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.toArray(a, i * 3);
    return g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  };
  const parts = [paint(new THREE.CylinderGeometry(0.035, 0.055, 1.6, 6).translate(0, 0.8, 0).toNonIndexed(), "#6b5842")];
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, lift = 0.5 - (i / 17) * 0.75, len = 0.62 + (i % 3) * 0.07, v: number[] = [];
    const at = (t: number) => [t * len, 1.6 + lift * t * 0.9 - t * t * 0.62, 0];
    for (let s = 0; s < 6; s++) {
      const t0 = s / 6, t1 = (s + 1) / 6, wide = (t: number) => 0.105 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1));
      const [x0, y0] = at(t0), [x1, y1] = at(t1), w0 = wide(t0), w1 = wide(t1);
      for (const k of [-1, 1]) v.push(x0, y0, 0, x1, y1, 0, x1, y1 - w1 * 0.7, k * w1, x0, y0, 0, x1, y1 - w1 * 0.7, k * w1, x0, y0 - w0 * 0.7, k * w0);
    }
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
    g.computeVertexNormals(); g.rotateY(a);
    parts.push(paint(g, i % 2 ? "#4c6636" : "#3b5530"));
  }
  return mergeGeometries(parts);
}

const CARS = 150;

export default function City({ progress }: { progress: Progress }) {
  const rings = useMemo(() => layout(), []);
  const group = useRef<THREE.Group>(null);
  const trees = useRef<THREE.InstancedMesh>(null);
  const cars = useRef<THREE.InstancedMesh>(null);
  const lamps = useRef<THREE.PointsMaterial>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const walls = useMemo(() => cityWalls(), []);
  const ground = useMemo(() => streets(), []);
  const palm = useMemo(() => palmGeometry(), []);
  const plane = useMemo(() => new THREE.RingGeometry(LAKE, 700, 96, 1).rotateX(-Math.PI / 2), []);

  const spots = useMemo(() => {
    const rnd = seeded(88);
    const list: { x: number; z: number; s: number; y: number }[] = [];
    for (let i = 0; i < 78; i++) { const a = (i / 78) * Math.PI * 2, r = LAKE + 1.5; list.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.95 + rnd() * 0.35, y: 0 }); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; list.push({ x: Math.cos(a) * 9.4, z: Math.sin(a) * 9.4, s: 0.8 + rnd() * 0.25, y: 0.15 }); }
    for (let i = 0; i < 150; i++) { const a = rnd() * Math.PI * 2, r = LAKE + 5 + rnd() * 24; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > -8 && Math.abs(x - HIGHWAY) > 6) list.push({ x, z, s: 0.8 + rnd() * 0.5, y: 0 }); }
    for (let z = -170; z < 170; z += 5) for (const k of [-5.4, 5.4]) list.push({ x: HIGHWAY + k, z, s: 1, y: 0 });
    return list;
  }, []);

  const lights = useMemo(() => {
    const v: number[] = [];
    for (let i = 0; i < 100; i++) { const a = (i / 100) * Math.PI * 2; v.push(Math.cos(a) * (LAKE + 0.35), 0.55, Math.sin(a) * (LAKE + 0.35)); }
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; v.push(Math.cos(a) * 11.2, 0.2, Math.sin(a) * 11.2); }
    for (let i = 0; i < 12; i++) for (const k of [-1.1, 1.1]) v.push(-12.5 - i * 2.05, 0.35, k); // bridge
    for (let z = -170; z < 170; z += 6) for (const k of [-5, 5]) v.push(HIGHWAY + k, 1.7, z);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  }, []);
  const glow = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#fff"); g.addColorStop(0.12, "rgba(255,226,180,.9)"); g.addColorStop(0.35, "rgba(255,170,90,.2)"); g.addColorStop(1, "rgba(255,150,70,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  const traffic = useMemo(() => { const rnd = seeded(9); return Array.from({ length: CARS }, (_, i) => ({ lane: i % 6, z: rnd() * 340 - 170, v: 7 + rnd() * 5 })); }, []);

  useLayoutEffect(() => {
    rings.forEach((list, k) => {
      const m = group.current!.children[k] as THREE.InstancedMesh, c = new THREE.Color();
      list.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.scale.set(b.w, b.h, b.d); o.rotation.set(0, b.r, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(b.tint)); });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [rings, o]);
  useEffect(() => {
    traffic.forEach((c, i) => cars.current?.setColorAt(i, new THREE.Color(c.lane < 3 ? "#ff2a12" : "#ffe6c4").multiplyScalar(2)));
    if (cars.current?.instanceColor) cars.current.instanceColor.needsUpdate = true;
  }, [traffic]);

  const grown = useRef(-1);
  useFrame(({ clock }) => {
    const p = progress.current, n = night(p);
    walls.uniforms.uLit.value = n * 0.42;
    ground.uniforms.uLit.value = n;
    ground.uniforms.uTime.value = clock.elapsedTime;
    ground.uniforms.uPlan.value = 1 - range(p, 0.14, 0.4);
    group.current?.children.forEach((m, k) => { const g = range(p, 0.14 + k * 0.05, 0.4 + k * 0.05); m.visible = g > 0.002; m.scale.y = Math.max(0.001, g); });
    if (lamps.current) lamps.current.opacity = n;
    const g = range(p, 0.2, 0.42);
    if (trees.current && Math.abs(g - grown.current) > 0.001) {
      grown.current = g;
      spots.forEach((t, i) => { o.position.set(t.x, t.y, t.z); o.scale.setScalar(Math.max(0.0001, t.s * g)); o.rotation.set(0, i * 1.7, 0); o.updateMatrix(); trees.current!.setMatrixAt(i, o.matrix); });
      trees.current.instanceMatrix.needsUpdate = true;
    }
    if (cars.current) {
      cars.current.visible = n > 0.01;
      if (n > 0.01) {
        traffic.forEach((c, i) => {
          const dir = c.lane < 3 ? -1 : 1;
          o.position.set(HIGHWAY + (c.lane - 2.5) * 1.5, 0.16, THREE.MathUtils.euclideanModulo(c.z + dir * c.v * clock.elapsedTime + 170, 340) - 170);
          o.scale.set(0.3 * n, 0.07, 0.75); o.rotation.set(0, 0, 0); o.updateMatrix();
          cars.current!.setMatrixAt(i, o.matrix);
        });
        cars.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <>
      <mesh geometry={plane} material={ground.material} />
      <group ref={group}>{rings.map((r, k) => <instancedMesh key={k} args={[undefined, undefined, r.length]} material={walls.material} frustumCulled={false}><boxGeometry /></instancedMesh>)}</group>
      <instancedMesh ref={trees} args={[undefined, undefined, spots.length]} geometry={palm} frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.85} side={THREE.DoubleSide} /></instancedMesh>
      <instancedMesh ref={cars} args={[undefined, undefined, CARS]} frustumCulled={false}><boxGeometry /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <points geometry={lights} renderOrder={3}><pointsMaterial ref={lamps} map={glow} size={2.1} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></points>
      {/* Quay wall and the footbridge to the island */}
      <mesh position-y={-0.35}><cylinderGeometry args={[LAKE, LAKE, 0.7, 96, 1, true]} /><meshStandardMaterial color="#777064" side={THREE.BackSide} roughness={0.9} /></mesh>
      <mesh position={[-24, 0.02, 0]}><boxGeometry args={[25.5, 0.16, 2.2]} /><meshStandardMaterial color="#8f887d" roughness={0.7} /></mesh>
    </>
  );
}
