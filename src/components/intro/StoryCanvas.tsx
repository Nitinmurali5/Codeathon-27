"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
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
import RelayWorld from "./RelayWorld";
import RelayLandmarks from "./RelayLandmarks";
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

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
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

      <RelayWorld />
      <RelayLandmarks />
      <RelayRunners />

      {contextOk && gl && hasLiveContext(gl) && (
        <EffectComposer multisampling={tier === "high" ? 4 : 0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1}
            luminanceSmoothing={0.2}
            intensity={1.15}
            radius={0.75}
          />
          <Vignette offset={0.25} darkness={0.65} />
          {tier === "high" ? (
            <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.16} />
          ) : (
            <></>
          )}
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}

      <Preload all />
    </Canvas>
  );
}
