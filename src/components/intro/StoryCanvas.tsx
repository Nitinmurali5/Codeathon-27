"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import IndianStreetWorld from "./street/IndianStreetWorld";
import FestivalLandmarks from "./street/FestivalLandmarks";
import { isDebugCullingEnabled, isDebugPerfEnabled } from "./street/streetPlacement";
import RelayRunners from "./RelayRunners";

type QualityTier = "high" | "low";

const DPR_TIERS: Record<QualityTier, [number, number]> = {
  high: [1, 1.75],
  low: [1, 1.5],
};

function detectInitialTier(): QualityTier {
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

interface DevPerfStats {
  fps: number;
  calls: number;
  triangles: number;
}

function DevPerfProbe({ onSample }: { onSample: (stats: DevPerfStats) => void }) {
  const gl = useThree((s) => s.gl);
  const acc = useRef({ frames: 0, elapsed: 0 });

  useFrame((_, delta) => {
    acc.current.frames += 1;
    acc.current.elapsed += delta;
    if (acc.current.elapsed >= 0.35) {
      const fps = Math.round(acc.current.frames / acc.current.elapsed);
      onSample({
        fps,
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      });
      acc.current.frames = 0;
      acc.current.elapsed = 0;
    }
  });

  return null;
}

export default function StoryCanvas({
  active,
  onReady,
}: {
  active: boolean;
  onReady?: () => void;
}) {
  const [contextOk, setContextOk] = useState(false);
  const [gl, setGl] = useState<THREE.WebGLRenderer | null>(null);
  const [tier, setTier] = useState<QualityTier>(detectInitialTier);
  const [dpr, setDpr] = useState<number | [number, number]>(() => DPR_TIERS[tier]);
  const [perfEnabled, setPerfEnabled] = useState(false);
  const [debugCulling, setDebugCulling] = useState(false);
  const [perfStats, setPerfStats] = useState<DevPerfStats>({ fps: 0, calls: 0, triangles: 0 });

  useEffect(() => {
    setPerfEnabled(isDebugPerfEnabled());
    setDebugCulling(isDebugCullingEnabled());
  }, []);

  return (
    <div className="relative h-full w-full">
      <Canvas
        frameloop={active ? "always" : "never"}
        shadows={tier === "high" ? "soft" : false}
        dpr={dpr}
        camera={{ position: [5, 2, 12], fov: 34, near: 0.1, far: 2000 }}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl: renderer }) => {
          setGl(renderer);
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          const dom = renderer.domElement;
          dom.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextOk(false);
          });
          dom.addEventListener("webglcontextrestored", () => {
            setContextOk(hasLiveContext(renderer));
          });
          setContextOk(hasLiveContext(renderer));
          requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
        }}
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => {
            setTier("low");
            setDpr(DPR_TIERS.low);
          }}
          onFallback={() => {
            setTier("low");
            setDpr(1);
          }}
        />

        {perfEnabled && <DevPerfProbe onSample={setPerfStats} />}
        <IndianStreetWorld qualityTier={tier} />
        <FestivalLandmarks />
        <RelayRunners qualityTier={tier} />

        {tier === "high" && contextOk && gl && hasLiveContext(gl) && (
          <EffectComposer multisampling={4}>
            <Bloom
              mipmapBlur
              luminanceThreshold={1.35}
              luminanceSmoothing={0.2}
              intensity={0.18}
              radius={0.3}
            />
            <Vignette offset={0.36} darkness={0.18} />
            <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.08} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}

        <Preload all />
      </Canvas>

      {perfEnabled && (
        <div className="pointer-events-none fixed left-4 top-20 z-50 rounded-md border border-white/20 bg-black/75 px-3 py-2 font-mono text-[11px] leading-relaxed text-amber-100 backdrop-blur">
          <div>FPS: {perfStats.fps}</div>
          <div>Draw calls: {perfStats.calls}</div>
          <div>Triangles: {perfStats.triangles.toLocaleString()}</div>
          <div>Tier: {tier}</div>
          <div>Culling: {debugCulling ? "DISABLED (?debugCulling=1)" : "frustum + bounds"}</div>
        </div>
      )}
    </div>
  );
}
