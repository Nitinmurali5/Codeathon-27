import * as THREE from "three";

const WAYPOINTS: [number, number, number][] = [
  [0, 0, 8],
  [0, 0, -14],
  [6, 0.5, -38],
  [14, 1.5, -62],
  [8, 2, -86],
  [-6, 2, -106],
  [-14, 1.5, -128],
  [-6, 1, -152],
  [8, 1.5, -174],
  [12, 2, -198],
  [2, 2.5, -222],
  [-6, 2, -244],
  [0, 2, -266],
  [0, 2, -290],
];

export const trackCurve = new THREE.CatmullRomCurve3(
  WAYPOINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  "centripetal"
);

export const TRACK_LENGTH = trackCurve.getLength();

const SAMPLES = 1600;
const posTable = new Float32Array((SAMPLES + 1) * 3);
const tanTable = new Float32Array((SAMPLES + 1) * 3);

{
  const tmp = new THREE.Vector3();
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    trackCurve.getPointAt(t, tmp);
    posTable.set([tmp.x, tmp.y, tmp.z], i * 3);
    trackCurve.getTangentAt(t, tmp);
    tanTable.set([tmp.x, tmp.y, tmp.z], i * 3);
  }
}

export interface TrackFrame {
  pos: THREE.Vector3;
  fwd: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function createTrackFrame(): TrackFrame {
  return {
    pos: new THREE.Vector3(),
    fwd: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
  };
}

export function sampleTrackFrame(
  u: number,
  out: TrackFrame = createTrackFrame()
): TrackFrame {
  const scaled = Math.min(Math.max(u, 0), 1) * SAMPLES;
  const idx = Math.min(Math.floor(scaled), SAMPLES - 1);
  const frac = scaled - idx;
  const a = idx * 3;
  const b = a + 3;

  out.pos.set(
    posTable[a] + (posTable[b] - posTable[a]) * frac,
    posTable[a + 1] + (posTable[b + 1] - posTable[a + 1]) * frac,
    posTable[a + 2] + (posTable[b + 2] - posTable[a + 2]) * frac
  );
  out.fwd
    .set(
      tanTable[a] + (tanTable[b] - tanTable[a]) * frac,
      0,
      tanTable[a + 2] + (tanTable[b + 2] - tanTable[a + 2]) * frac
    )
    .normalize();
  out.right.crossVectors(out.fwd, WORLD_UP).normalize();
  out.up.copy(WORLD_UP);
  return out;
}

const scratchFrame = createTrackFrame();

export function trackPoint(
  u: number,
  lateral = 0,
  height = 0,
  out = new THREE.Vector3()
): THREE.Vector3 {
  const f = sampleTrackFrame(u, scratchFrame);
  return out
    .copy(f.pos)
    .addScaledVector(f.right, lateral)
    .addScaledVector(f.up, height);
}

export function trackYaw(u: number): number {
  const f = sampleTrackFrame(u, scratchFrame);
  return Math.atan2(f.fwd.x, f.fwd.z);
}

/** Deterministic PRNG for repeatable procedural placement */
export function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

export const skyState = {
  top: new THREE.Color("#0e0824"),
  horizon: new THREE.Color("#6e1838"),
  bottom: new THREE.Color("#12061a"),
  sun: new THREE.Color("#ff6a3d"),
  sunDir: new THREE.Vector3(0, 0, 1),
  moonDir: new THREE.Vector3(-0.5, 0.55, -0.6).normalize(),
  night: 1,
  dawn: 0,
};

export const rimUniforms = {
  uRimColor: { value: new THREE.Color("#ff5a7a") },
  uRimStrength: { value: 0.9 },
};

export const trackShaderUniforms = {
  uLit: { value: 0 },
  uTime: { value: 0 },
  uFogColor: { value: skyState.horizon },
  uFogNear: { value: 70 },
  uFogFar: { value: 300 },
};

let cachedGradientMap: THREE.DataTexture | null = null;
const toonMaterialCache = new Map<string, THREE.MeshToonMaterial>();
const glowMaterialCache = new Map<string, THREE.MeshBasicMaterial>();

export function getToonGradient(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;
  // Smooth 4-band animated-short-film toon ramp: readable lifted shadows + crisp sunlit roll-off
  const bands = new Uint8Array([
    108, 108, 108, 255,
    166, 166, 166, 255,
    218, 218, 218, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(bands, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedGradientMap = tex;
  return tex;
}

export function getToonMaterial(
  color: string,
  opts: {
    emissive?: string;
    glow?: number;
    side?: THREE.Side;
    rim?: boolean;
  } = {}
): THREE.MeshToonMaterial {
  const key = `toon:${color}:${opts.emissive ?? ""}:${opts.glow ?? 0}:${
    opts.side ?? THREE.FrontSide
  }:${opts.rim !== false}`;
  const existing = toonMaterialCache.get(key);
  if (existing) return existing;

  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradient(),
    emissive: new THREE.Color(opts.emissive ?? 0),
    emissiveIntensity: opts.glow ?? 0,
    side: opts.side ?? THREE.FrontSide,
  });

  if (opts.rim !== false) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRimColor = rimUniforms.uRimColor;
      shader.uniforms.uRimStrength = rimUniforms.uRimStrength;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform vec3 uRimColor;\nuniform float uRimStrength;"
        )
        .replace(
          "#include <opaque_fragment>",
          `float rimFactor = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
          rimFactor = smoothstep(0.55, 0.85, rimFactor);
          outgoingLight += uRimColor * rimFactor * uRimStrength;
          #include <opaque_fragment>`
        );
    };
    mat.customProgramCacheKey = () => "codeathon-toon-rim";
  }

  toonMaterialCache.set(key, mat);
  return mat;
}

export function getGlowMaterial(color: string, multiplier = 3): THREE.MeshBasicMaterial {
  const key = `glow:${color}:${multiplier}`;
  const existing = glowMaterialCache.get(key);
  if (existing) return existing;

  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(multiplier),
    toneMapped: false,
  });
  glowMaterialCache.set(key, mat);
  return mat;
}

export function disposeSharedTrackResources(): void {
  toonMaterialCache.forEach((m) => m.dispose());
  toonMaterialCache.clear();
  glowMaterialCache.forEach((m) => m.dispose());
  glowMaterialCache.clear();
  cachedGradientMap?.dispose();
  cachedGradientMap = null;
}
