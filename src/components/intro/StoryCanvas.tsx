"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { CHAPTERS, storyState } from "@/lib/storyState";
import IndianStreetWorld from "./street/IndianStreetWorld";
import FestivalLandmarks from "./street/FestivalLandmarks";
import {
  getAnimIsolationMode,
  getDebugCharFilter,
  isBenchmarkEnabled,
  isDebugCharsEnabled,
  isDebugCullingEnabled,
  isDebugEnvEnabled,
  isDebugGfxEnabled,
  isDebugPerfEnabled,
  isEnvAnimDisabledByUrl,
  isGfxPolishDisabledByUrl,
  type AnimIsolationMode,
} from "./street/streetPlacement";
import {
  envAnim,
  getEnvDiagSnapshot,
  gfxPolish,
  type EnvDiagSnapshot,
  type EnvQualityTier,
} from "./street/streetEnvironmentAnim";
import RelayRunners, { type CharDebugReport } from "./RelayRunners";

const DPR_TIERS: Record<EnvQualityTier, [number, number]> = {
  high: [1, 1.75],
  medium: [1, 1.3],
  low: [1, 1.05],
};

function detectInitialTier(): EnvQualityTier {
  if (typeof window === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const narrow = window.innerWidth < 820;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const lowSpec = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
  return narrow || coarse || lowSpec ? "low" : "high";
}

function hasLiveContext(renderer: THREE.WebGLRenderer): boolean {
  const ctx = renderer.getContext();
  return !ctx.isContextLost() && ctx.getContextAttributes() !== null;
}

function estimateVisibleChars(p: number): number {
  let count = 1; // Arjun always visible
  if (p >= 0.095 && p <= 0.99) count += 1; // Meera
  if (p >= 0.285 && p <= 0.99) count += 1; // Karthik
  if (p >= 0.475 && p <= 0.99) count += 1; // Rahul
  if (p >= 0.585) count += 1; // Nandini
  return count;
}

export interface ChapterBenchResult {
  chapter: string;
  p: number;
  avgFps: number;
  low1Fps: number;
  avgMs: number;
  calls: number;
  triangles: number;
  tier: EnvQualityTier;
}

export interface TierTransitionRecord {
  atSec: number;
  from: EnvQualityTier;
  to: EnvQualityTier;
  avgFps: number;
  low1Fps: number;
}

interface DevPerfStats {
  fps: number;
  low1Fps: number;
  frameMs: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  activeChars: number;
  dpr: number;
  env?: EnvDiagSnapshot;
}

const BENCH_SAMPLES = [
  { chapter: "Ch1 Start", p: 0.04 },
  { chapter: "Ch2 Ideate", p: 0.22 },
  { chapter: "Ch3 Tracks", p: 0.40 },
  { chapter: "Ch4 Handoff", p: 0.59 },
  { chapter: "Ch5 Sprint", p: 0.77 },
  { chapter: "Ch6 Finish", p: 0.94 },
] as const;

function DevPerfAndAdaptiveController({
  active,
  tier,
  tierLocked,
  trackMetrics,
  trackEnv,
  benchmarkTrigger,
  onTierChange,
  onSample,
  onBenchComplete,
}: {
  active: boolean;
  tier: EnvQualityTier;
  tierLocked: boolean;
  trackMetrics: boolean;
  trackEnv: boolean;
  benchmarkTrigger: number;
  onTierChange: (next: EnvQualityTier, transition: TierTransitionRecord) => void;
  onSample: (stats: DevPerfStats) => void;
  onBenchComplete: (rows: ChapterBenchResult[]) => void;
}) {
  const gl = useThree((s) => s.gl);
  const stateRef = useRef({
    mountedAt: performance.now(),
    lastTransitionAt: performance.now(),
    ring: [] as number[],
    reportAcc: 0,
    reportFrames: 0,
    reportMsSum: 0,
    benchActive: false,
    benchRunId: 0,
    benchIdx: 0,
    benchStageElapsed: 0,
    benchSavedTarget: 0,
    benchFrames: [] as number[],
    benchCallsSum: 0,
    benchTrisSum: 0,
    benchRows: [] as ChapterBenchResult[],
  });

  // Restore gl.info.autoReset on unmount cleanly
  useEffect(() => {
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = true;
    };
  }, [gl]);

  // Start automated 6-chapter benchmark when trigger increments cleanly
  useEffect(() => {
    if (benchmarkTrigger <= 0) return;
    const st = stateRef.current;
    st.benchActive = true;
    st.benchRunId = benchmarkTrigger;
    st.benchIdx = 0;
    st.benchStageElapsed = 0;
    st.benchSavedTarget = storyState.target;
    st.benchFrames = [];
    st.benchCallsSum = 0;
    st.benchTrisSum = 0;
    st.benchRows = [];
    storyState.target = BENCH_SAMPLES[0].p;
    storyState.p = BENCH_SAMPLES[0].p;
    storyState.snap = true;
  }, [benchmarkTrigger]);

  // Sample previous frame's accumulated gl.info BEFORE resetting, using negative priority (-10)
  // so R3F's built-in gl.render() remains enabled on low & medium tiers when EffectComposer is off.
  useFrame((_, delta) => {
    envAnim.trackMetrics = trackEnv;
    const now = performance.now();
    const st = stateRef.current;

    const calls = gl.info.render.calls;
    const triangles = gl.info.render.triangles;
    gl.info.reset();

    // Ignore tab-resume or single huge suspend spikes cleanly
    if (!active || delta <= 0 || delta > 0.25) return;
    const ms = delta * 1000;

    st.ring.push(ms);
    if (st.ring.length > 120) st.ring.shift();

    // 1. Sequential 6-chapter benchmark stepper (only when ?benchmark=1 or button clicked)
    if (st.benchActive) {
      st.benchStageElapsed += delta;
      // Dwell 0.35s for camera/LOD settle, then record 1.0s of real frames
      if (st.benchStageElapsed >= 0.35) {
        st.benchFrames.push(ms);
        st.benchCallsSum += calls;
        st.benchTrisSum += triangles;
      }
      if (st.benchStageElapsed >= 1.35) {
        const frames = st.benchFrames.length > 0 ? st.benchFrames : [ms];
        const avgMs = frames.reduce((a, b) => a + b, 0) / frames.length;
        const sorted = [...frames].sort((a, b) => a - b);
        const p99Ms = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))];
        st.benchRows.push({
          chapter: BENCH_SAMPLES[st.benchIdx].chapter,
          p: BENCH_SAMPLES[st.benchIdx].p,
          avgFps: Math.round(1000 / Math.max(avgMs, 0.1)),
          low1Fps: Math.round(1000 / Math.max(p99Ms, 0.1)),
          avgMs: Math.round(avgMs * 10) / 10,
          calls: Math.round(st.benchCallsSum / frames.length),
          triangles: Math.round(st.benchTrisSum / frames.length),
          tier,
        });

        st.benchIdx += 1;
        if (st.benchIdx < BENCH_SAMPLES.length) {
          st.benchStageElapsed = 0;
          st.benchFrames = [];
          st.benchCallsSum = 0;
          st.benchTrisSum = 0;
          storyState.target = BENCH_SAMPLES[st.benchIdx].p;
          storyState.p = BENCH_SAMPLES[st.benchIdx].p;
          storyState.snap = true;
        } else {
          st.benchActive = false;
          storyState.target = st.benchSavedTarget;
          storyState.p = st.benchSavedTarget;
          storyState.snap = true;
          const finalRows = [...st.benchRows];
          onBenchComplete(finalRows);
          if (typeof window !== "undefined") {
            (window as unknown as Record<string, unknown>).__CODEATHON_PERF__ = {
              tier,
              chapters: finalRows,
              timestamp: new Date().toISOString(),
            };
          }
        }
      }
    }

    // 2. Hysteresis & cooldown adaptive quality controller (skip 2s warmup & manual lock)
    const sinceMount = (now - st.mountedAt) / 1000;
    const sinceTransition = (now - st.lastTransitionAt) / 1000;
    if (!tierLocked && sinceMount > 2.2 && st.ring.length >= 45 && !st.benchActive) {
      const avgMs = st.ring.reduce((a, b) => a + b, 0) / st.ring.length;
      const avgFps = Math.round(1000 / Math.max(avgMs, 0.1));
      const sorted = [...st.ring].sort((a, b) => a - b);
      const p99Ms = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))];
      const low1Fps = Math.round(1000 / Math.max(p99Ms, 0.1));

      if (avgMs > 29.0 && sinceTransition >= 3.5) {
        if (tier === "high") {
          st.lastTransitionAt = now;
          st.ring.length = 0;
          onTierChange("medium", {
            atSec: Math.round(sinceMount * 10) / 10,
            from: "high",
            to: "medium",
            avgFps,
            low1Fps,
          });
        } else if (tier === "medium" && avgMs > 35.0) {
          st.lastTransitionAt = now;
          st.ring.length = 0;
          onTierChange("low", {
            atSec: Math.round(sinceMount * 10) / 10,
            from: "medium",
            to: "low",
            avgFps,
            low1Fps,
          });
        }
      } else if (
        st.ring.length >= 90 &&
        avgFps >= 54 &&
        low1Fps >= 36 &&
        sinceTransition >= 6.5
      ) {
        if (tier === "low") {
          st.lastTransitionAt = now;
          st.ring.length = 0;
          onTierChange("medium", {
            atSec: Math.round(sinceMount * 10) / 10,
            from: "low",
            to: "medium",
            avgFps,
            low1Fps,
          });
        } else if (tier === "medium") {
          st.lastTransitionAt = now;
          st.ring.length = 0;
          onTierChange("high", {
            atSec: Math.round(sinceMount * 10) / 10,
            from: "medium",
            to: "high",
            avgFps,
            low1Fps,
          });
        }
      }
    }

    // 3. Emit diagnostic HUD update every ~0.35s ONLY when debug HUD is active
    if (!trackMetrics) return;
    st.reportFrames += 1;
    st.reportMsSum += ms;
    st.reportAcc += delta;
    if (st.reportAcc >= 0.35) {
      const avgMs = st.reportMsSum / Math.max(st.reportFrames, 1);
      const fps = Math.round(1000 / Math.max(avgMs, 0.1));
      const sorted = [...st.ring].sort((a, b) => a - b);
      const p99Ms = sorted.length
        ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))]
        : avgMs;
      const low1Fps = Math.round(1000 / Math.max(p99Ms, 0.1));

      const snapshot: DevPerfStats = {
        fps,
        low1Fps,
        frameMs: Math.round(avgMs * 10) / 10,
        calls,
        triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        activeChars: estimateVisibleChars(storyState.p),
        dpr: Math.round(gl.getPixelRatio() * 100) / 100,
        env: trackEnv ? getEnvDiagSnapshot() : undefined,
      };
      onSample(snapshot);
      if (typeof window !== "undefined" && !st.benchActive) {
        (window as unknown as Record<string, unknown>).__CODEATHON_PERF__ = {
          tier,
          chapter:
            CHAPTERS.find((c) => storyState.p >= c.from && storyState.p < c.to)?.id ??
            CHAPTERS[0].id,
          ...snapshot,
        };
      }
      st.reportAcc = 0;
      st.reportFrames = 0;
      st.reportMsSum = 0;
    }
  }, -10);

  return null;
}

export default function StoryCanvas({
  active,
  onReady,
  onContextLost,
}: {
  active: boolean;
  onReady?: () => void;
  onContextLost?: (lost: boolean) => void;
}) {
  const [contextOk, setContextOk] = useState(false);
  const [gl, setGl] = useState<THREE.WebGLRenderer | null>(null);
  const onContextLostRef = useRef(onContextLost);
  onContextLostRef.current = onContextLost;
  const [envTier, setEnvTier] = useState<EnvQualityTier>(detectInitialTier);
  const [tierLocked, setTierLocked] = useState(false);
  const [transitions, setTransitions] = useState<TierTransitionRecord[]>([]);
  const [perfEnabled, setPerfEnabled] = useState(false);
  const [debugEnv, setDebugEnv] = useState(false);
  const [debugGfx, setDebugGfx] = useState(false);
  const [envAnimUiOn, setEnvAnimUiOn] = useState(true);
  const [gfxPolishOn, setGfxPolishOn] = useState(true);
  const [debugCulling, setDebugCulling] = useState(false);
  const [debugChars, setDebugChars] = useState(false);
  const [animMode, setAnimMode] = useState<AnimIsolationMode>("hybrid");
  const [debugCharFilter, setDebugCharFilter] = useState<string | null>(null);
  const [benchmarkTrigger, setBenchmarkTrigger] = useState(0);
  const [benchRows, setBenchRows] = useState<ChapterBenchResult[] | null>(null);
  const [perfStats, setPerfStats] = useState<DevPerfStats>({
    fps: 0,
    low1Fps: 0,
    frameMs: 0,
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    activeChars: 1,
    dpr: 1,
  });
  const [charDebug, setCharDebug] = useState<CharDebugReport | null>(null);

  useEffect(() => {
    const benchOn = isBenchmarkEnabled();
    setPerfEnabled(isDebugPerfEnabled() || benchOn);
    if (benchOn) setBenchmarkTrigger((v) => v + 1);
    const envOn = !isEnvAnimDisabledByUrl();
    envAnim.devOverrideEnabled = envOn;
    setEnvAnimUiOn(envOn);
    const gfxOn = !isGfxPolishDisabledByUrl();
    gfxPolish.enabled = gfxOn;
    setGfxPolishOn(gfxOn);
    setDebugEnv(isDebugEnvEnabled());
    setDebugGfx(isDebugGfxEnabled());
    setDebugCulling(isDebugCullingEnabled());
    setDebugChars(isDebugCharsEnabled());
    setAnimMode(getAnimIsolationMode());
    setDebugCharFilter(getDebugCharFilter());
  }, []);

  // Cleanly attach/detach WebGL context lifecycle listeners and update tone mapping
  useEffect(() => {
    if (!gl) return;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = gfxPolishOn ? 1.06 : 1.0;

    const dom = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextOk(false);
      onContextLostRef.current?.(true);
    };
    const handleRestored = () => {
      const ok = hasLiveContext(gl);
      setContextOk(ok);
      onContextLostRef.current?.(!ok);
    };
    dom.addEventListener("webglcontextlost", handleLost);
    dom.addEventListener("webglcontextrestored", handleRestored);
    return () => {
      dom.removeEventListener("webglcontextlost", handleLost);
      dom.removeEventListener("webglcontextrestored", handleRestored);
    };
  }, [gl, gfxPolishOn]);

  const charQualityTier: "high" | "low" = envTier === "low" ? "low" : "high";
  const dpr = DPR_TIERS[envTier];
  const useShadows = gfxPolishOn ? envTier !== "low" : charQualityTier === "high";
  const usePostFx =
    envTier === "high" && gfxPolishOn && contextOk && gl && hasLiveContext(gl);

  const handleManualTier = (t: EnvQualityTier) => {
    setTierLocked(true);
    setEnvTier(t);
  };

  return (
    <div className="relative h-full w-full">
      <Canvas
        frameloop={active ? "always" : "never"}
        shadows={useShadows ? "soft" : false}
        dpr={dpr}
        camera={{ position: [5, 2, 12], fov: 34, near: 0.1, far: 2000 }}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl: renderer }) => {
          setGl(renderer);
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = gfxPolishOn ? 1.06 : 1.0;
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          const ok = hasLiveContext(renderer);
          setContextOk(ok);
          onContextLost?.(!ok);
          requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
        }}
      >
        <DevPerfAndAdaptiveController
          active={active}
          tier={envTier}
          tierLocked={tierLocked}
          trackMetrics={perfEnabled || debugEnv || debugGfx}
          trackEnv={debugEnv}
          benchmarkTrigger={benchmarkTrigger}
          onTierChange={(next, rec) => {
            setEnvTier(next);
            setTransitions((prev) => [...prev.slice(-7), rec]);
          }}
          onSample={setPerfStats}
          onBenchComplete={setBenchRows}
        />

        <IndianStreetWorld
          qualityTier={charQualityTier}
          envTier={envTier}
          gfxPolishEnabled={gfxPolishOn}
        />
        <FestivalLandmarks />
        <RelayRunners
          qualityTier={charQualityTier}
          animMode={animMode}
          debugCharFilter={debugCharFilter}
          onCharDebug={debugChars ? setCharDebug : undefined}
        />

        {usePostFx && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              luminanceThreshold={1.28}
              luminanceSmoothing={0.28}
              intensity={0.2}
              radius={0.36}
            />
            <Vignette offset={0.42} darkness={0.11} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>

      {(perfEnabled || debugEnv || debugGfx) && (
        <div className="fixed left-4 top-20 z-50 flex flex-col gap-2">
          {perfEnabled && (
            <div className="max-w-sm rounded-md border border-white/20 bg-black/85 px-3 py-2 font-mono text-[11px] leading-relaxed text-amber-100">
              <div>
                FPS: {perfStats.fps} · 1% Low: {perfStats.low1Fps} ({perfStats.frameMs}ms)
              </div>
              <div>
                Draw calls: {perfStats.calls} · Tris: {perfStats.triangles.toLocaleString()}
              </div>
              <div>
                Tier: {envTier} {tierLocked ? "(locked)" : "(auto)"} · DPR: {perfStats.dpr} · Chars: {perfStats.activeChars}
              </div>
              <div>
                Mem: {perfStats.geometries} geos · {perfStats.textures} tex
              </div>
              <div>Culling: {debugCulling ? "DISABLED (?debugCulling=1)" : "frustum + LOD"}</div>
              {transitions.length > 0 && (
                <div className="mt-1 border-t border-white/15 pt-1 text-[10px] text-amber-300/90">
                  Switches ({transitions.length}):{" "}
                  {transitions
                    .slice(-3)
                    .map((tr) => `${tr.from}->${tr.to}@${tr.atSec}s(${tr.avgFps}fps)`)
                    .join(" · ")}
                </div>
              )}
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setBenchRows(null);
                    setBenchmarkTrigger((v) => v + 1);
                  }}
                  className="rounded border border-amber-400/50 bg-amber-950/80 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-800/80"
                >
                  Run 6-Ch Benchmark
                </button>
                {tierLocked && (
                  <button
                    type="button"
                    onClick={() => setTierLocked(false)}
                    className="rounded border border-white/25 px-2 py-0.5 text-[10px] text-white/80 hover:bg-white/10"
                  >
                    Auto Tier
                  </button>
                )}
              </div>
              {benchRows && (
                <div className="mt-1.5 border-t border-white/15 pt-1 text-[10px] leading-tight text-emerald-200">
                  {benchRows.map((r) => (
                    <div key={r.chapter}>
                      {r.chapter.padEnd(11)} {String(r.avgFps).padStart(2)}fps (1%:{r.low1Fps}) · {r.calls} calls · {Math.round(r.triangles / 1000)}k tris [{r.tier}]
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {debugGfx && (
            <div className="max-w-xs rounded-md border border-amber-300/40 bg-black/85 px-3 py-2 font-mono text-[10px] leading-snug text-amber-100">
              <div className="mb-1 text-amber-300">
                GFX DBG · {perfStats.fps} FPS (1%:{perfStats.low1Fps}) ({perfStats.frameMs}ms)
              </div>
              <div>
                Tier: {envTier} · Calls: {perfStats.calls} · Tris: {perfStats.triangles.toLocaleString()}
              </div>
              <div>
                Shadows:{" "}
                {!useShadows
                  ? "disabled (contact AO)"
                  : `${envTier === "high" ? "1536px" : "1024px"} PCFSoft`}
              </div>
              <div>
                PostFX: {usePostFx ? "Bloom(0.20) + Vignette(0.11) + ACES" : "Renderer ACESFilmic only"}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setGfxPolishOn((v) => !v)}
                  className="rounded border border-amber-400/50 bg-amber-950/80 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-800/80"
                >
                  Gfx Polish: {gfxPolishOn ? "ON" : "OFF"}
                </button>
                {(["low", "medium", "high"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleManualTier(t)}
                    className={`rounded border px-1.5 py-0.5 text-[10px] uppercase ${
                      envTier === t
                        ? "border-amber-300 bg-amber-500/30 text-amber-200"
                        : "border-white/20 text-white/70"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {debugEnv && (
            <div className="max-w-xs rounded-md border border-emerald-300/35 bg-black/85 px-3 py-2 font-mono text-[10px] leading-snug text-emerald-100">
              <div className="mb-1 flex items-center justify-between gap-2 text-amber-300">
                <span>
                  ENV DBG · {perfStats.fps} FPS ({perfStats.frameMs}ms) · calls={perfStats.calls}
                </span>
              </div>
              <div>
                Tier: {envTier} (blend={(perfStats.env?.tierBlend ?? 1).toFixed(2)}) · Wind=
                {(perfStats.env?.windStrength ?? 0).toFixed(2)}
              </div>
              <div>
                Zones: {perfStats.env?.activeZones.join(", ") || "none"}
              </div>
              <div>
                Systems: {perfStats.env?.activeSystems.join(", ") || "idle"}
              </div>
              <div>
                AnimInstances: {perfStats.env?.animatedInstances ?? 0} · Particles:{" "}
                {perfStats.env?.activeParticles ?? 0} · ExtraDraws:{" "}
                {perfStats.env?.envDrawCalls ?? 0}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !envAnimUiOn;
                    envAnim.devOverrideEnabled = next;
                    setEnvAnimUiOn(next);
                  }}
                  className="rounded border border-emerald-400/50 bg-emerald-950/80 px-2 py-0.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-800/80"
                >
                  Env Anim: {envAnimUiOn ? "ON" : "OFF"}
                </button>
                {(["low", "medium", "high"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleManualTier(t)}
                    className={`rounded border px-1.5 py-0.5 text-[10px] uppercase ${
                      envTier === t
                        ? "border-amber-300 bg-amber-500/30 text-amber-200"
                        : "border-white/20 text-white/70"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {debugChars && charDebug && (
        <div className="pointer-events-none fixed bottom-20 left-4 z-50 max-w-2xl rounded-md border border-cyan-300/35 bg-black/85 px-3 py-2 font-mono text-[10px] leading-snug text-cyan-100">
          <div className="mb-1 flex flex-wrap gap-3 text-amber-300">
            <span>
              ch={charDebug.chapter} p={charDebug.p.toFixed(3)} dt={charDebug.dtMs.toFixed(1)}ms
            </span>
            <span>vel={charDebug.scrollVel.toFixed(3)}</span>
            <span>mode={charDebug.animMode}</span>
            {charDebug.debugCharFilter && <span>char={charDebug.debugCharFilter}</span>}
            {charDebug.anomalies.length > 0 && (
              <span className="font-bold text-rose-400">
                ANOMALIES={charDebug.anomalies.length} (window.__CODEATHON_ANIM_DEBUG__)
              </span>
            )}
          </div>
          {charDebug.entries.map((e) => {
            const a = e.anim;
            const flag = a?.invalidTransform
              ? " [ERR:XFORM]"
              : a && !a.running && charDebug.animMode !== "rest" && charDebug.animMode !== "procedural"
                ? " [ERR:STOPPED]"
                : "";
            return (
              <div
                key={e.name}
                className={`${e.visible ? "opacity-100" : "opacity-40"} ${flag ? "text-rose-300" : ""}`}
              >
                {e.name.padEnd(7)} [{a?.mode ?? "proc"}] I:{(a?.wIdle ?? 0).toFixed(2)} W:
                {(a?.wWalk ?? 0).toFixed(2)} S:{(a?.wSprint ?? 0).toFixed(2)} J:
                {(a?.wJump ?? 0).toFixed(2)} | yaw={e.rootYawDeg.toFixed(0)}° upY=
                {(a?.bodyUpY ?? 1).toFixed(2)} | B=[{a?.bodyEulerDeg.join(",") ?? "0"}] H=[
                {a?.headEulerDeg.join(",") ?? "0"}] L=[{a?.handLEulerDeg.join(",") ?? "0"}]
                {flag}
              </div>
            );
          })}
          {charDebug.anomalies.length > 0 && (
            <div className="mt-1 border-t border-white/15 pt-1 text-rose-300">
              Last: {charDebug.anomalies[charDebug.anomalies.length - 1].name} @ p=
              {charDebug.anomalies[charDebug.anomalies.length - 1].p.toFixed(3)} (
              {charDebug.anomalies[charDebug.anomalies.length - 1].reason})
            </div>
          )}
        </div>
      )}
    </div>
  );
}
