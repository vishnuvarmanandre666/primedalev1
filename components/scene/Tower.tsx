"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FLOORS, FLOOR_H, TOP, built, clamp, night, range, towerGlass, twist, width } from "./shared";
import type { Progress } from "../TowerScene";

const POSTS = 9; // eight columns and the lift core

function strut(a: number[], b: number[], thick: number) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
  const g = new THREE.BoxGeometry(thick, from.distanceTo(to), thick);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  const mid = from.add(to).multiplyScalar(0.5);
  return g.translate(mid.x, mid.y, mid.z);
}

function craneGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const h = 5, s = 0.2, T = 0.035;
  const c = [[-s, -s], [s, -s], [s, s], [-s, s]];
  c.forEach(([x, z], k) => {
    parts.push(strut([x, 0, z], [x, h, z], 0.05));
    const [nx, nz] = c[(k + 1) % 4];
    for (let i = 0; i < 12; i++) parts.push(strut([x, (i * h) / 12, z], [nx, ((i + 1) * h) / 12, nz], T));
  });
  // Jib: a triangular truss
  const truss = (from: number, to: number) => {
    parts.push(strut([from, h, -0.16], [to, h, -0.16], 0.05), strut([from, h, 0.16], [to, h, 0.16], 0.05), strut([from, h + 0.32, 0], [to, h + 0.22, 0], 0.05));
    const n = Math.round(Math.abs(to - from) / 0.4);
    for (let i = 0; i < n; i++) {
      const x = from + ((to - from) * i) / n, x2 = from + ((to - from) * (i + 0.5)) / n, x3 = from + ((to - from) * (i + 1)) / n;
      for (const z of [-0.16, 0.16]) parts.push(strut([x, h, z], [x2, h + 0.27, 0], T), strut([x2, h + 0.27, 0], [x3, h, z], T));
    }
  };
  truss(0, 7.4); truss(0, -2.4);
  parts.push(strut([0, h, 0], [0, h + 1.5, 0], 0.09), strut([0, h + 1.5, 0], [5.6, h + 0.25, 0], 0.025), strut([0, h + 1.5, 0], [-2.2, h + 0.3, 0], 0.025));
  parts.push(new THREE.BoxGeometry(0.7, 0.7, 0.42).translate(-2.1, h - 0.35, 0), new THREE.BoxGeometry(0.42, 0.42, 0.4).translate(0.35, h - 0.25, 0.3));
  parts.push(strut([5.2, h, 0], [5.2, h - 2.6, 0], 0.02), new THREE.BoxGeometry(1.1, 0.1, 0.6).translate(5.2, h - 2.65, 0));
  return mergeGeometries(parts);
}

function blueprintGeometry() {
  const pts: number[] = [];
  const corner = (i: number, k: number) => {
    const a = twist(i) + (k * Math.PI) / 2 + Math.PI / 4, r = (width(i) * Math.SQRT2) / 2;
    return [Math.cos(a) * r, i * FLOOR_H, Math.sin(a) * r];
  };
  for (let i = 0; i <= FLOORS; i++) for (let k = 0; k < 4; k++) {
    pts.push(...corner(i, k), ...corner(i, k + 1));
    if (i < FLOORS) {
      const mid = (j: number) => corner(j, k).map((v, n) => (v + corner(j, k + 1)[n]) / 2);
      pts.push(...corner(i, k), ...corner(i + 1, k), ...mid(i), ...mid(i + 1));
    }
  }
  pts.push(8, 0, 0, 8, TOP, 0); // dimension line
  for (let i = 0; i <= FLOORS; i += 4) pts.push(7.6, i * FLOOR_H, 0, 8.4, i * FLOOR_H, 0);
  return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
}

export default function Tower({ progress }: { progress: Progress }) {
  const slabs = useRef<THREE.InstancedMesh>(null);
  const glass = useRef<THREE.InstancedMesh>(null);
  const rails = useRef<THREE.InstancedMesh>(null);
  const posts = useRef<THREE.InstancedMesh>(null);
  const crane = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const slabMat = useRef<THREE.MeshStandardMaterial>(null);
  const lobby = useRef<THREE.MeshStandardMaterial>(null);
  const crownMat = useRef<THREE.MeshStandardMaterial>(null);
  const last = useRef(-1);
  const o = useMemo(() => new THREE.Object3D(), []);
  const skin = useMemo(() => towerGlass(), []);
  const lines = useMemo(() => blueprintGeometry(), []);
  const craneGeo = useMemo(() => craneGeometry(), []);
  // Four glass sheets with no top or bottom
  const railGeo = useMemo(() => new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1, true).rotateY(Math.PI / 4), []);

  useFrame(({ clock }) => {
    const p = progress.current, b = built(p), n = night(p);
    skin.uniforms.uLit.value = n * 0.62;
    if (lineMat.current) lineMat.current.opacity = 0.6 * (1 - range(p, 0.34, 0.6));
    if (slabMat.current) slabMat.current.emissiveIntensity = n * 0.075;
    if (lobby.current) lobby.current.emissiveIntensity = n * 1.1;
    if (crownMat.current) crownMat.current.emissiveIntensity = n * 0.9;
    const roof = range(p, 0.58, 0.66);
    if (crown.current) { crown.current.visible = roof > 0.01; crown.current.scale.set(1, Math.max(0.001, roof), 1); }
    if (crane.current) {
      const s = range(p, 0.1, 0.15) * (1 - range(p, 0.58, 0.64));
      crane.current.visible = s > 0.01;
      crane.current.scale.setScalar(Math.max(s, 0.001));
      crane.current.position.y = Math.min(FLOORS, Math.max(0, b - 3)) * FLOOR_H;
      crane.current.rotation.y = clock.elapsedTime * 0.07 + p * 4;
    }
    if (Math.abs(b - last.current) < 0.002 || !slabs.current || !glass.current || !rails.current || !posts.current) return;
    last.current = b;
    for (let i = 0; i < FLOORS; i++) {
      const t = clamp((b - i) / 3), e = 1 - Math.pow(1 - t, 3); // structure first
      const g = clamp((b - 6 - i) / 4), ge = 1 - Math.pow(1 - g, 3); // glazing follows six floors behind
      const w = width(i), y = i * FLOOR_H, a = -twist(i);
      const put = (m: THREE.InstancedMesh, k: number, show: boolean, px: number, py: number, pz: number, sx: number, sy: number, sz: number) => {
        o.rotation.y = a;
        o.position.set(px * Math.cos(a) + pz * Math.sin(a), py, -px * Math.sin(a) + pz * Math.cos(a));
        if (show) o.scale.set(sx, sy, sz); else o.scale.setScalar(0);
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
      };
      const drop = (1 - e) * 3.4;
      put(slabs.current, i, t > 0, 0, y + drop, 0, w + 0.75, 0.09, w + 0.75);
      put(glass.current, i, g > 0, 0, y + FLOOR_H / 2, 0, w * (1.16 - 0.16 * ge), FLOOR_H - 0.1, w * (1.16 - 0.16 * ge));
      put(rails.current, i, g > 0.6 && i > 1, 0, y + 0.14, 0, w + 0.7, 0.2, w + 0.7);
      const c = w * 0.44, tall = (FLOOR_H - 0.08) * e;
      [[-c, -c], [c, -c], [c, c], [-c, c], [0, -c], [c, 0], [0, c], [-c, 0]].forEach(([x, z], k) => put(posts.current!, i * POSTS + k, t > 0, x, y + tall / 2 + 0.04, z, 0.17, tall, 0.17));
      put(posts.current, i * POSTS + 8, t > 0, 0, y + tall / 2 + 0.04, 0, w * 0.4, tall, w * 0.4);
    }
    for (const m of [slabs.current, glass.current, rails.current, posts.current]) m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <lineSegments geometry={lines}><lineBasicMaterial ref={lineMat} color="#a9c8f5" transparent opacity={0.6} depthWrite={false} fog={false} /></lineSegments>
      <instancedMesh ref={slabs} args={[undefined, undefined, FLOORS]} frustumCulled={false} castShadow receiveShadow>
        <boxGeometry /><meshStandardMaterial ref={slabMat} color="#d9d5cd" roughness={0.6} emissive="#ffb46e" emissiveIntensity={0} />
      </instancedMesh>
      <instancedMesh ref={glass} args={[undefined, undefined, FLOORS]} material={skin.material} frustumCulled={false} castShadow><boxGeometry /></instancedMesh>
      <instancedMesh ref={posts} args={[undefined, undefined, FLOORS * POSTS]} frustumCulled={false} castShadow receiveShadow><boxGeometry /><meshStandardMaterial color="#9a958c" roughness={0.9} /></instancedMesh>
      <instancedMesh ref={rails} args={[undefined, undefined, FLOORS]} geometry={railGeo} frustumCulled={false} renderOrder={2}>
        <meshStandardMaterial color="#bcd3e2" metalness={0.9} roughness={0.08} transparent opacity={0.24} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>
      <group ref={crane}><mesh geometry={craneGeo} castShadow><meshStandardMaterial color="#d8a53a" roughness={0.55} metalness={0.2} /></mesh></group>

      {/* Roof screen and mast */}
      <group ref={crown} position-y={TOP} rotation-y={-twist(FLOORS)}>
        <mesh position-y={0.05}><boxGeometry args={[6.8, 0.1, 6.8]} /><meshStandardMaterial color="#d9d5cd" roughness={0.6} /></mesh>
        {Array.from({ length: 52 }, (_, i) => {
          const side = Math.floor(i / 13), k = (i % 13) / 12 - 0.5, half = 2.9;
          const [x, z] = side === 0 ? [k * 5.8, -half] : side === 1 ? [half, k * 5.8] : side === 2 ? [k * 5.8, half] : [-half, k * 5.8];
          return <mesh key={i} position={[x, 0.6, z]}><boxGeometry args={[0.07, 1.05, 0.07]} /><meshStandardMaterial color="#cfd4da" metalness={0.8} roughness={0.3} /></mesh>;
        })}
        {[[0, -2.9, 5.9, 0.12], [0, 2.9, 5.9, 0.12], [-2.9, 0, 0.12, 5.9], [2.9, 0, 0.12, 5.9]].map(([x, z, w, d]) => <mesh key={`${x},${z}`} position={[x, 1.16, z]}><boxGeometry args={[w, 0.12, d]} /><meshStandardMaterial color="#cfd4da" metalness={0.6} roughness={0.35} /></mesh>)}
        <mesh position-y={0.5}><boxGeometry args={[4.6, 0.9, 4.6]} /><meshStandardMaterial ref={crownMat} color="#8b8d90" roughness={0.6} emissive="#ffb067" emissiveIntensity={0} /></mesh>
        <mesh position-y={3}><cylinderGeometry args={[0.03, 0.09, 5, 8]} /><meshStandardMaterial color="#dfe3e8" metalness={0.8} roughness={0.3} /></mesh>
      </group>

      {/* Island, steps and glazed lobby */}
      {[[11.6, -0.12, 0.5], [10.9, 0.02, 0.4], [10.2, 0.1, 0.36]].map(([r, y, h], i) => (
        <mesh key={r} position-y={y - 0.1} receiveShadow><cylinderGeometry args={[r, r, h, 72]} /><meshStandardMaterial color={i === 2 ? "#8d857a" : "#6f695f"} roughness={0.7} /></mesh>
      ))}
      <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[6.6, 6.6, 0.8, 64, 1, true]} /><meshStandardMaterial ref={lobby} color="#2a3038" metalness={0.8} roughness={0.12} emissive="#ffa65c" emissiveIntensity={0} /></mesh>
      <mesh position={[0, 1, 0]} castShadow receiveShadow><cylinderGeometry args={[7.5, 7.5, 0.13, 72]} /><meshStandardMaterial color="#7d756b" roughness={0.6} /></mesh>
    </group>
  );
}
