"use client";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import Tower from "./scene/Tower";
import City from "./scene/City";
import { LAKE, clamp, night, range, skyShader, waterShader } from "./scene/shared";

export type Progress = RefObject<number>;

const skyMaterial = (map: THREE.Texture | null, env: number) => new THREE.ShaderMaterial({
  ...skyShader, side: THREE.BackSide, depthWrite: false,
  uniforms: { uSky: { value: map }, uDay: { value: env }, uDark: { value: 0 }, uEnv: { value: env } },
});

function World({ progress, onReady }: { progress: Progress; onReady: () => void }) {
  const { gl, scene } = useThree();
  const [map, setMap] = useState<THREE.Texture | null>(null);
  const sky = useMemo(() => skyMaterial(map, 0), [map]);
  const sun = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.HemisphereLight>(null);
  const grid = useRef<THREE.GridHelper>(null);
  const fog = useMemo(() => ({ plan: new THREE.Color("#04142e"), day: new THREE.Color("#7f8390"), night: new THREE.Color("#5d5668"), mix: new THREE.Color() }), []);

  // One photographed dusk sky is the backdrop, the main light and what the glass reflects
  useEffect(() => {
    let live = true;
    new THREE.TextureLoader().load("/img/sky.webp", (t) => {
      if (!live) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      setMap(t);
    }, undefined, onReady);
    return () => { live = false; };
  }, [onReady]);
  useEffect(() => {
    if (!map) return;
    const pmrem = new THREE.PMREMGenerator(gl), s = new THREE.Scene(), m = skyMaterial(map, 1), geo = new THREE.SphereGeometry(20, 64, 32);
    s.add(new THREE.Mesh(geo, m));
    const target = pmrem.fromScene(s, 0);
    scene.environment = target.texture;
    const id = setTimeout(onReady, 250); // let the first full frames compile behind the loader
    return () => { clearTimeout(id); scene.environment = null; target.dispose(); pmrem.dispose(); m.dispose(); geo.dispose(); };
  }, [gl, scene, map, onReady]);

  useFrame(() => {
    const p = progress.current, day = map ? range(p, 0.13, 0.4) : 0, n = night(p);
    sky.uniforms.uDay.value = day;
    sky.uniforms.uDark.value = n;
    scene.environmentIntensity = 0.08 + day * (1.05 - 0.72 * n);
    const f = scene.fog as THREE.FogExp2 | null;
    if (f) { f.color.copy(fog.mix.lerpColors(fog.plan, fog.day, day).lerp(fog.night, n)); f.density = 0.0052 - 0.0008 * n; }
    if (sun.current) sun.current.intensity = 3.4 * day * (1 - 0.94 * n);
    if (fill.current) fill.current.intensity = 0.25 + 0.2 * day * (1 - n);
    if (grid.current) { const m = grid.current.material as THREE.Material; m.opacity = 0.2 * (1 - range(p, 0.14, 0.32)); grid.current.visible = m.opacity > 0.002; }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#04142e", 0.005]} />
      <mesh material={sky} frustumCulled={false} renderOrder={-1}><sphereGeometry args={[600, 64, 32]} /></mesh>
      <directionalLight ref={sun} position={[62, 26, -52]} color="#ffb27a" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}
        shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={34} shadow-camera-bottom={-30} shadow-camera-near={10} shadow-camera-far={170} />
      <hemisphereLight ref={fill} args={["#a9c2ee", "#2a2018", 0.3]} />
      <gridHelper ref={grid} args={[240, 80, "#7fa6de", "#7fa6de"]} position-y={0.03} material-transparent material-depthWrite={false} />
    </>
  );
}

function Water({ progress, wide }: { progress: Progress; wide: boolean }) {
  const { size } = useThree();
  const mirror = useMemo(() => {
    const m = new Reflector(new THREE.CircleGeometry(LAKE, 96), { textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 2, shader: waterShader });
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.22;
    return m;
  }, []);
  useEffect(() => { const k = wide ? 0.6 : 0.5; mirror.getRenderTarget().setSize(Math.round(size.width * k), Math.round(size.height * k)); }, [mirror, size, wide]);
  useEffect(() => () => mirror.dispose(), [mirror]);
  useFrame(({ clock }) => {
    const u = (mirror.material as THREE.ShaderMaterial).uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uDay.value = range(progress.current, 0.13, 0.4);
    u.uLit.value = night(progress.current);
  });
  return <primitive object={mirror} />;
}

// progress, camera position, look-at, sideways shift of the tower (share of the screen width)
const PATH: [number, [number, number, number], [number, number, number], number][] = [
  [0, [-6, 9, 54], [0, 17.5, 0], 0.22],
  [0.22, [26, 15, 44], [0, 16, 0], 0.22],
  [0.42, [17, 1.5, 28], [0, 16.5, 0], -0.2],
  [0.64, [-30, 17, 42], [0, 18, 0], 0.2],
  [0.84, [-33, 32, 42], [0, 16.5, 0], 0.2],
  [1, [-6, 26, 13], [0, 25, 0], 0],
];

function Rig({ progress }: { progress: Progress }) {
  const curves = useMemo(() => [1, 2].map((k) => new THREE.CatmullRomCurve3(PATH.map((s) => new THREE.Vector3(...(s[k] as [number, number, number]))))), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const mouse = useRef({ x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => { pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }; };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useFrame(({ camera, size }, dt) => {
    const p = clamp(progress.current);
    let i = 0;
    while (i < PATH.length - 2 && p > PATH[i + 1][0]) i++;
    const t = clamp((p - PATH[i][0]) / (PATH[i + 1][0] - PATH[i][0]));
    const u = (i + t) / (PATH.length - 1);
    curves[0].getPoint(u, camera.position);
    curves[1].getPoint(u, look);
    const k = 1 - Math.exp(-dt * 3);
    mouse.current.x += (pointer.current.x - mouse.current.x) * k;
    mouse.current.y += (pointer.current.y - mouse.current.y) * k;
    camera.position.x += mouse.current.x * 1.6;
    camera.position.y = Math.max(1.1, camera.position.y + mouse.current.y * 0.8);
    camera.lookAt(look);
    const cam = camera as THREE.PerspectiveCamera;
    const tall = size.width < size.height;
    const shift = PATH[i][3] + (PATH[i + 1][3] - PATH[i][3]) * t * t * (3 - 2 * t);
    cam.fov = tall ? 66 : 44;
    cam.setViewOffset(size.width, size.height, tall ? 0 : -shift * size.width, tall ? -0.19 * size.height * (1 - range(p, 0.84, 1)) : 0, size.width, size.height);
  }, -1);
  return null;
}

function Post() {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.5, 0.92));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera]);
  useEffect(() => { composer.setPixelRatio(gl.getPixelRatio()); composer.setSize(size.width, size.height); }, [composer, gl, size]);
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame(() => composer.render(), 1);
  return null;
}

export default function TowerScene({ progress, active, onReady }: { progress: Progress; active: boolean; onReady: () => void }) {
  const wide = typeof window !== "undefined" && window.innerWidth > 900;
  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows="percentage"
      frameloop={active ? "always" : "never"}
      camera={{ fov: 44, near: 0.5, far: 1300, position: [-6, 9, 54] }}
      gl={{ antialias: !wide, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      aria-hidden="true"
    >
      <Rig progress={progress} />
      <World progress={progress} onReady={onReady} />
      <City progress={progress} />
      <Tower progress={progress} />
      <Water progress={progress} wide={wide} />
      {wide && <Post />}
    </Canvas>
  );
}
