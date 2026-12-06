import * as THREE from "three";
import { CHAPTERS, LANDMARKS, storyState } from "@/lib/storyState";
import { trackPoint } from "../RelayTrack";

export type EnvQualityTier = "low" | "medium" | "high";

export type StreetSpatialZone =
  | "start"
  | "chai"
  | "market"
  | "courtyard"
  | "cinema"
  | "finale";

export interface EnvDiagSnapshot {
  enabled: boolean;
  tier: EnvQualityTier;
  tierBlend: number;
  windStrength: number;
  activeZones: StreetSpatialZone[];
  activeSystems: string[];
  animatedInstances: number;
  activeParticles: number;
  envDrawCalls: number;
}

const ZONE_CENTERS: Record<StreetSpatialZone, THREE.Vector3> = {
  start: trackPoint(LANDMARKS.start, 0, 1.5),
  chai: trackPoint(0.205, 4.5, 1.5),
  market: trackPoint(LANDMARKS.fork, 0, 1.5),
  courtyard: trackPoint(LANDMARKS.pass - 0.015, 0, 1.5),
  cinema: trackPoint(LANDMARKS.arena, 5.5, 2.5),
  finale: trackPoint(LANDMARKS.finish, 0, 2.0),
};

const tmpDelta = new THREE.Vector3();

/** Shared Phase 7 graphical polish toggle & character separation rim uniforms */
export const gfxPolish = {
  enabled: true,
  charRimUniforms: {
    uCharRimColor: { value: new THREE.Color("#FFF4DC") },
    uCharRimStrength: { value: 0.22 },
  },
};

/** Centralized mutable store updated once per frame by EnvironmentAnimController */
export const envAnim = {
  enabled: true,
  devOverrideEnabled: true,
  time: 0,
  dt: 0,
  tier: "high" as EnvQualityTier,
  tierBlend: 1, // smooth 0..1 intensity factor (low=0.45, medium=0.78, high=1.0)
  windDirX: 0.86,
  windDirZ: -0.51,
  windStrength: 1.0,
  camPos: new THREE.Vector3(0, 3, 12),
  activeChapter: CHAPTERS[0].id,
  zoneDist: {
    start: 0,
    chai: 999,
    market: 999,
    courtyard: 999,
    cinema: 999,
    finale: 999,
  } as Record<StreetSpatialZone, number>,
  activeZones: [] as StreetSpatialZone[],
  // Per-frame telemetry accumulators (populated only when debugEnv/perf HUD reads snapshot)
  trackMetrics: false,
  systemsSet: new Set<string>(),
  animatedInstances: 0,
  activeParticles: 0,
  envDrawCalls: 0,
  // Shared GPU uniforms for vertex-shader wind (canopy foliage, cloth banners)
  shaderUniforms: {
    uEnvTime: { value: 0 },
    uEnvWind: { value: new THREE.Vector3(0.86, 0, -0.51) },
    uEnvStrength: { value: 1.0 },
  },
};

const TIER_TARGET_BLEND: Record<EnvQualityTier, number> = {
  low: 0.45,
  medium: 0.78,
  high: 1.0,
};

/** Computes distance squared between camera and a static 3D coordinate without allocations */
export function camDistSqTo(x: number, y: number, z: number): number {
  const dx = envAnim.camPos.x - x;
  const dy = envAnim.camPos.y - y;
  const dz = envAnim.camPos.z - z;
  return dx * dx + dy * dy + dz * dz;
}

/** Smooth 1->0 spatial activation falloff between inner and outer camera distances */
export function spatialFalloff(distSq: number, innerRadius: number, outerRadius: number): number {
  const outerSq = outerRadius * outerRadius;
  if (distSq >= outerSq) return 0;
  const innerSq = innerRadius * innerRadius;
  if (distSq <= innerSq) return 1;
  const d = Math.sqrt(distSq);
  const t = 1 - (d - innerRadius) / (outerRadius - innerRadius);
  return t * t * (3 - 2 * t);
}

/** Registers lightweight diagnostic counts when ?debugEnv=1 is active */
export function recordEnvMetric(system: string, instances = 0, particles = 0, drawCalls = 0): void {
  if (!envAnim.trackMetrics) return;
  envAnim.systemsSet.add(system);
  envAnim.animatedInstances += instances;
  envAnim.activeParticles += particles;
  envAnim.envDrawCalls += drawCalls;
}

/** Updates global shared clock, wind, tier interpolation, and spatial zones once per frame */
export function stepEnvironmentController(
  camera: THREE.Camera,
  delta: number,
  tier: EnvQualityTier,
  pageVisible: boolean
): void {
  const dt = Math.min(Math.max(delta, 0), 0.05);
  envAnim.dt = dt;
  envAnim.tier = tier;
  envAnim.enabled = envAnim.devOverrideEnabled && !storyState.reduced && pageVisible;

  const targetBlend = envAnim.enabled ? TIER_TARGET_BLEND[tier] : 0;
  envAnim.tierBlend += (targetBlend - envAnim.tierBlend) * (1 - Math.exp(-4.5 * Math.max(dt, 0.001)));
  if (!envAnim.enabled && envAnim.tierBlend < 0.005) envAnim.tierBlend = 0;

  if (envAnim.enabled) {
    envAnim.time += dt;
  }

  // Gentle consistent street breeze with smooth gust modulation
  const gust = 0.8 + 0.22 * Math.sin(envAnim.time * 0.42) + 0.08 * Math.cos(envAnim.time * 0.95);
  envAnim.windStrength = gust * envAnim.tierBlend;

  envAnim.shaderUniforms.uEnvTime.value = envAnim.time;
  envAnim.shaderUniforms.uEnvStrength.value =
    tier === "low" ? 0 : envAnim.windStrength; // Distant canopy shader disabled on low tier

  envAnim.camPos.copy(camera.position);

  const p = storyState.p;
  const ch = CHAPTERS.find((c) => p >= c.from && p < c.to);
  envAnim.activeChapter = ch ? ch.id : CHAPTERS[0].id;

  envAnim.activeZones.length = 0;
  for (const zone of Object.keys(ZONE_CENTERS) as StreetSpatialZone[]) {
    const center = ZONE_CENTERS[zone];
    const d = tmpDelta.subVectors(envAnim.camPos, center).length();
    envAnim.zoneDist[zone] = d;
    if (d < 58) {
      envAnim.activeZones.push(zone);
    }
  }

  // Clear per-frame accumulators cleanly before components run
  envAnim.systemsSet.clear();
  envAnim.animatedInstances = 0;
  envAnim.activeParticles = 0;
  envAnim.envDrawCalls = 0;
}

export function getEnvDiagSnapshot(): EnvDiagSnapshot {
  return {
    enabled: envAnim.enabled,
    tier: envAnim.tier,
    tierBlend: Math.round(envAnim.tierBlend * 100) / 100,
    windStrength: Math.round(envAnim.windStrength * 100) / 100,
    activeZones: [...envAnim.activeZones],
    activeSystems: Array.from(envAnim.systemsSet),
    animatedInstances: envAnim.animatedInstances,
    activeParticles: envAnim.activeParticles,
    envDrawCalls: envAnim.envDrawCalls,
  };
}
