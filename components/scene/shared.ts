import * as THREE from "three";

export const FLOORS = 56;
export const FLOOR_H = 0.62; // one floor, about 3.4 m, so 1 unit is about 5.5 m
export const TOP = FLOORS * FLOOR_H;
export const LAKE = 36; // radius of the water around the tower
export const HIGHWAY = 50;
export const BLOCK = 10; // street grid

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const range = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
export const built = (p: number) => range(p, 0.1, 0.62) * (FLOORS + 12);
export const twist = (i: number) => (i / FLOORS) * Math.PI * 0.5;
export const width = (i: number) => 7.6 - 1.5 * (i / FLOORS) + Math.sin((i / FLOORS) * Math.PI) * 0.5;
/** 0 at daylight, 1 once the city lights are on */
export const night = (p: number) => range(p, 0.5, 0.78);
/** Repeatable pseudo-random numbers, so the city is the same on every visit */
export const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export const NOISE = `
  float rnd(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(rnd(i), rnd(i+vec2(1,0)), f.x), mix(rnd(i+vec2(0,1)), rnd(i+vec2(1,1)), f.x), f.y); }`;

type Uniforms = Record<string, { value: unknown }>;

/** Adds shader code to a standard material, so it keeps real lighting, reflections and fog. */
function extend(params: THREE.MeshStandardMaterialParameters, key: string, uniforms: Uniforms, vertex: string, declare: string, parts: Record<string, string>) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${declare}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${vertex}`);
    let f = s.fragmentShader.replace("#include <common>", `#include <common>\n${declare}\n${Object.keys(uniforms).map((u) => `uniform float ${u};`).join("")}\n${NOISE}`);
    for (const [chunk, code] of Object.entries(parts)) f = f.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => key;
  return m;
}

const BOX_DECLARE = "varying vec3 vP; varying vec3 vFace; varying vec3 vRay; varying float vSeed; varying float vWorldY;";
const BOX_VERTEX = `
  mat3 boxM = mat3(instanceMatrix);
  vec3 size = max(vec3(length(boxM[0]), length(boxM[1]), length(boxM[2])), vec3(1e-4));
  vP = position * size; vFace = normal; vSeed = float(gl_InstanceID);
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.);
  vWorldY = wp.y;
  vRay = (wp.xyz - cameraPosition) * mat3(boxM[0] / size.x, boxM[1] / size.y, boxM[2] / size.z);`;

/** Curtain wall with real depth: each window shows a small furnished room that shifts as the camera moves. */
export function towerGlass() {
  const uniforms = { uLit: { value: 0 } };
  const material = extend({ color: "#ffffff", metalness: 1, roughness: 0.05, envMapIntensity: 1.25 }, "tower-glass", uniforms, BOX_VERTEX, BOX_DECLARE, {
    color_fragment: `
      bool isSide = abs(vFace.x) > .5;
      vec3 T = isSide ? vec3(0,0,1) : vec3(1,0,0);
      float H = ${(FLOOR_H - 0.1).toFixed(3)};
      float u = dot(vP, T) + 40.; float y = vP.y + H * .5;
      float faceId = dot(vFace, vec3(3., 0., 7.));
      float pw = .5;
      float aa = fwidth(u);
      float edge = (.5 - abs(fract(u / pw) - .5)) * pw;
      float frame = (1. - smoothstep(.016, .016 + aa * 1.2, edge)) * min(1., .04 / max(aa, .001));
      frame = max(frame, 1. - smoothstep(.02, .035, y)); frame = max(frame, smoothstep(H - .035, H - .02, y));
      if (abs(vFace.y) > .5) frame = 1.;
      // Room behind the glass
      float rw = 1.5, depth = 1.7;
      float rid = floor(u / rw); vec2 key = vec2(rid + faceId * 11., vSeed);
      vec3 d = normalize(vec3(dot(vRay, T), vRay.y, max(1e-3, -dot(vRay, vFace))));
      vec3 o = vec3(fract(u / rw) * rw, y, 0.);
      float tx = (d.x > 0. ? rw - o.x : -o.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x);
      float ty = (d.y > 0. ? H - o.y : -o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
      float tz = depth / d.z;
      float t = min(min(abs(tx), abs(ty)), tz);
      vec3 hit = o + d * t;
      float style = rnd(key + 5.);
      vec3 paint = mix(vec3(.62,.52,.42), vec3(.7,.68,.64), style);
      vec3 room = paint;
      if (t == tz) {
        vec2 q = vec2(hit.x / rw, hit.y / H);
        if (abs(q.x - .3 - style * .4) < .13 && abs(q.y - .58) < .17) room = mix(vec3(.12,.16,.24), vec3(.55,.3,.18), rnd(key + 2.)); // picture
        if (q.y < .3 && abs(q.x - .5) < .32) room = mix(vec3(.2,.22,.27), vec3(.45,.36,.28), rnd(key + 3.)); // sofa
      } else if (t == abs(ty)) room = d.y > 0. ? vec3(.95,.9,.82) : vec3(.34,.22,.14);
      else room *= .8;
      vec3 lamp = vec3(rw * .5, H * .92, depth * .55);
      float light = .28 + .5 / (1. + 7. * dot(hit - lamp, hit - lamp));
      if (t == abs(ty) && d.y > 0.) light += .9 * smoothstep(.14, .05, length((hit - lamp).xz));
      room *= light;
      float drape = rnd(key + 8.);
      float cover = drape < .45 ? .22 : drape > .9 ? 1. : 0.;
      float cx = o.x / rw;
      if (cx < cover || cx > 1. - cover * .7) room = vec3(.52,.45,.37) * (.62 + .14 * sin(u * 70.)) * (.5 + .5 * y / H);
      float on = smoothstep(1. - uLit, 1.05 - uLit, rnd(key));
      vec3 tone = mix(vec3(1., .55, .24), vec3(1., .8, .56), rnd(key + 9.));
      float dim = .55 + .75 * rnd(key + 4.);
      float facing = clamp(-dot(normalize(vRay), vFace), 0., 1.);
      vec3 inside = room * tone * dim * on * (1. - .85 * pow(1. - facing, 4.)) * (1. - frame);
      diffuseColor.rgb = mix(vec3(.3,.36,.42), vec3(.16,.17,.19), frame);`,
    roughnessmap_fragment: "roughnessFactor = mix(.045, .42, frame);",
    metalnessmap_fragment: "metalnessFactor = mix(1., .7, frame);",
    normal_fragment_maps: `{ vec2 pane = vec2(floor(u / pw) + faceId * 13., vSeed);
      normal = normalize(normal + (vec3(rnd(pane), rnd(pane + 1.), .5) - .5) * .045 * (1. - frame)); }`,
    emissivemap_fragment: "totalEmissiveRadiance += inside * 1.75;",
  });
  return { material, uniforms };
}

/** City buildings: three facade types, small varied windows, street light washing up the lower floors. */
export function cityWalls() {
  const uniforms = { uLit: { value: 0 } };
  const material = extend({ color: "#ffffff", metalness: 0, roughness: 0.7 }, "city-walls", uniforms, BOX_VERTEX, BOX_DECLARE, {
    color_fragment: `
      bool isSide = abs(vFace.x) > .5; float roof = step(.5, abs(vFace.y));
      float u = isSide ? vP.z : vP.x;
      float kind = fract(floor(vSeed * .25) * .618);
      vec2 cell = kind < .4 ? vec2(.34, .31) : kind < .7 ? vec2(.9, .31) : vec2(.26, .62);
      vec2 g = vec2(u / cell.x + 60., vWorldY / cell.y);
      vec2 f = fract(g); vec2 id = floor(g) + vec2(vSeed * 3.1 + (isSide ? 31. : 0.) + dot(vFace, vec3(2.)), vSeed);
      vec2 fw = max(fwidth(g), vec2(1e-3));
      vec2 lo = kind < .4 ? vec2(.2, .24) : kind < .7 ? vec2(.03, .3) : vec2(.1, .06);
      vec2 a = smoothstep(lo - fw * .5, lo + fw * .5, f) * (1. - smoothstep(1. - lo - fw * .5, 1. - lo + fw * .5, f));
      float far = smoothstep(.35, 1.1, max(fw.x, fw.y));
      float mean = (1. - 2. * lo.x) * (1. - 2. * lo.y);
      float glass = mix(a.x * a.y, mean, far) * (1. - roof);
      float r = rnd(id), power = uLit * (.35 + .9 * rnd(vec2(vSeed, 4.)));
      float lit = mix(smoothstep(1. - power, 1.03 - power, r) * (.35 + rnd(id + 3.)), power * .6, far);
      vec3 tone = mix(vec3(1., .62, .32), vec3(.95, .92, .88), step(.72, rnd(id + 7.)));
      vec3 wall = diffuseColor.rgb * (.86 + .14 * vnoise(vec2(u, vWorldY) * 2.));
      wall = mix(wall, vec3(.2,.21,.23) * (.7 + .5 * vnoise(vP.xz * 1.7)), roof);
      wall *= .45 + .55 * smoothstep(0., 5., vWorldY); // darker near the street, where less sky reaches
      diffuseColor.rgb = mix(wall, vec3(.2,.25,.31), glass);`,
    roughnessmap_fragment: "roughnessFactor = mix(.78, .12, glass);",
    metalnessmap_fragment: "metalnessFactor = glass;",
    emissivemap_fragment: `totalEmissiveRadiance += tone * glass * lit * .62;
      totalEmissiveRadiance += vec3(1., .55, .25) * wall * uLit * 2.2 * exp(-vWorldY * .55) * (1. - roof);`,
  });
  return { material, uniforms };
}

/** Ground: sandy blocks, asphalt streets, pools of lamp light and moving traffic. */
export function streets() {
  const uniforms = { uLit: { value: 0 }, uTime: { value: 0 }, uPlan: { value: 1 } };
  const material = extend({ color: "#ffffff", metalness: 0, roughness: 0.92 }, "streets", uniforms,
    "vG = (modelMatrix * vec4(position, 1.)).xz;", "varying vec2 vG;", {
      color_fragment: `
        vec2 q = vG / ${BLOCK.toFixed(1)}; vec2 e = (.5 - abs(fract(q) - .5)) * ${BLOCK.toFixed(1)};
        float px = max(fwidth(vG.x), fwidth(vG.y));
        float road = 1. - smoothstep(.95, 1.05 + px, min(e.x, e.y));
        float hw = 1. - smoothstep(4.6, 4.7 + px, abs(vG.x - ${HIGHWAY.toFixed(1)}));
        float shore = smoothstep(${(LAKE + 3.2).toFixed(1)}, ${(LAKE + 3.5).toFixed(1)}, length(vG));
        road = max(road, hw) * shore;
        float grain = vnoise(vG * 3.) * .5 + vnoise(vG * .35) * .5;
        vec3 sand = mix(vec3(.34,.28,.22), vec3(.5,.43,.34), grain);
        sand = mix(sand, vec3(.09,.14,.07), smoothstep(.55, .7, vnoise(vG * .23 + 9.)) * .75); // planting
        vec3 paving = vec3(.46,.42,.37) * (.85 + .15 * step(.5, fract((vG.x + vG.y) * .9)));
        vec3 base = mix(paving, sand, shore);
        base = mix(base, vec3(.055,.058,.065) * (.8 + .4 * grain), road);
        float lane = (1. - smoothstep(.04, .05 + px, abs(fract((vG.x - ${HIGHWAY.toFixed(1)}) / 1.5) - .5) * 1.5)) * step(.5, fract(vG.y * .4)) * hw;
        base = mix(base, vec3(.6), lane * .5 * (1. - smoothstep(.1, .5, px)));
        diffuseColor.rgb = mix(base, vec3(.004,.012,.03), uPlan);`,
      emissivemap_fragment: `
        bool alongX = e.y < e.x; float run = alongX ? vG.x : vG.y; float off = alongX ? e.y : e.x;
        float lamps = exp(-pow((fract(run / 5.) - .5) * 5., 2.) * .5) * exp(-off * off * .6);
        totalEmissiveRadiance += vec3(1., .56, .24) * (road * .06 + lamps * .17) * shore * uLit * (.5 + grain);
        // Traffic: small head and tail lights moving along the street grid
        float line = floor((alongX ? q.y : q.x) + .5);
        float signed_ = (alongX ? fract(q.y + .5) : fract(q.x + .5)) - .5;
        float dir = signed_ > 0. ? 1. : -1.;
        float s = run * 1.1 - dir * uTime * (1.2 + rnd(vec2(line, dir)));
        float car = step(.8, rnd(vec2(floor(s), line * 7. + dir))) * smoothstep(.5, .1, abs(fract(s) - .5)) * smoothstep(.3, .1, abs(off - .45));
        totalEmissiveRadiance += (dir > 0. ? vec3(1., .85, .62) : vec3(1., .12, .05)) * car * road * (1. - hw) * uLit * 1.3 * (1. - smoothstep(.3, .9, px));`,
    });
  return { material, uniforms };
}

export const skyShader = {
  vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  // The photo covers the upper half of the sphere. It is turned so the sunset sits behind the skyline.
  fragmentShader: `varying vec3 vD; uniform sampler2D uSky; uniform float uDay; uniform float uDark; uniform float uEnv;
    void main(){
      vec3 d = normalize(vD);
      float lift = max(abs(d.y), .002);
      vec2 uv = vec2(fract(atan(d.z, d.x) / 6.2831853 + .5 + .211), 1. - (.5 - asin(lift) / 3.14159265) * 2048. / 1040.);
      vec3 c = textureLod(uSky, uv, 0.).rgb;
      float l = dot(c, vec3(.3,.6,.1));
      c *= uEnv > .5 ? 1. + 5. * smoothstep(.55, 1., l) : .74; // give the sun back its strength for reflections
      if (d.y < 0.) c *= mix(1., .18, smoothstep(0., .25, -d.y));
      c *= mix(vec3(1.), vec3(.5,.45,.62), uDark);
      c = mix(c, vec3(1.,.5,.24) * l * .95, uDark * smoothstep(.45, .95, l) * .8); // soften the clipped sun into orange
      vec3 plan = mix(vec3(.012,.036,.09), vec3(.004,.013,.037), clamp(d.y, 0., 1.));
      gl_FragColor = vec4(mix(plan, c, uDay), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export const waterShader = {
  name: "Lagoon",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uDay: { value: 0 }, uLit: { value: 0 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){ vUv = textureMatrix * vec4(position, 1.); vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uDay, uLit; varying vec4 vUv; varying vec3 vW; ${NOISE}
    float waves(vec2 p){ return vnoise(p * .55 + uTime * vec2(.2,.1)) * .62 + vnoise(p * 1.4 - uTime * vec2(.16,.3)) * .28 + vnoise(p * 3.4 + uTime * .4) * .1; }
    void main(){
      vec2 p = vW.xz; float s = .06;
      float h = waves(p);
      vec2 n = vec2(waves(p + vec2(s, 0.)) - h, waves(p + vec2(0., s)) - h) / s;
      vec3 v = cameraPosition - vW; float dist = length(v); v /= dist; n *= 1. / (1. + dist * dist * .0006);
      vec4 uv = vUv; uv.xy += n * uv.w * .028 * vec2(.6, 1.4);
      vec3 mirror = texture2DProj(tDiffuse, uv).rgb;
      vec3 N = normalize(vec3(-n.x * .16, 1., -n.y * .16));
      float fres = .06 + .94 * pow(1. - clamp(dot(N, v), 0., 1.), 3.2);
      vec3 deep = mix(vec3(.004,.012,.03), vec3(.008,.04,.055), uDay) * (1. - .5 * uLit);
      float bank = smoothstep(${(LAKE - 2).toFixed(1)}, ${LAKE.toFixed(1)}, length(p)) + smoothstep(13.5, 11.5, length(p));
      deep += vec3(1., .55, .25) * .05 * bank * uLit;
      gl_FragColor = vec4(mix(deep, mirror, clamp(fres + .1, 0., 1.)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
