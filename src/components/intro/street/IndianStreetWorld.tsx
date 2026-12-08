"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sampleCurve, storyState } from "@/lib/storyState";
import {
  getToonMaterial,
  rimUniforms,
  seededRandom,
  skyState,
  trackPoint,
  trackShaderUniforms,
  trackYaw,
} from "../RelayTrack";
import { BUILDING_PALETTES, STREET_PALETTE } from "./streetPalette";
import { getCachedStandardMaterial } from "../textures/proceduralTextures";
import { getCachedStreetGeometry } from "./streetGeometry";
import StreetCorridor, { isPlazaZone } from "./StreetCorridor";
import {
  StreetBuilding,
  type BuildingStyle,
  type StreetBuildingProps,
} from "./StreetBuilding";
import type { ShopCategory } from "./ShopFront";
import {
  AfternoonDustMotes,
  BuntingString,
  FairyLightString,
  MarigoldGarland,
} from "./StreetDecorations";
import { StreetTree, WallMuralPanel } from "./StreetProps";
import { inwardRoadYaw, isDebugCullingEnabled, streetSidePlacement } from "./streetPlacement";
import {
  ChaiApproachHybridBuildings,
  ENABLE_CHAI_CORNER_HYBRID,
} from "./HybridChaiCornerAssets";
import {
  envAnim,
  gfxPolish,
  recordEnvMetric,
  stepEnvironmentController,
  type EnvQualityTier,
} from "./streetEnvironmentAnim";

const fogBaseColor = new THREE.Color(STREET_PALETTE.fogWarm);
const fogPolishColor = new THREE.Color("#EAE3D6");
const sunHighlightColor = new THREE.Color("#FFF2DC");
const sunBaseColor = new THREE.Color("#FFF5E0");
const lightOffset = new THREE.Vector3();

// Smooth chapter-progressive afternoon sun intensity [0..1] (subtle emphasis, zero abrupt jumps)
const CHAPTER_SUN_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0.0, 2.22],   // Ch1 Entrance: crisp welcoming light
  [0.21, 2.15],  // Ch2 Chai Corner: warm inviting stall feel
  [0.39, 2.18],  // Ch3 Market: vibrant rich colors
  [0.58, 2.16],  // Ch4 Courtyard: balanced clear handoff
  [0.77, 2.06],  // Ch5 Cinema Square: slightly deeper contrast so marquee pops
  [0.95, 2.26],  // Ch6 Finale: celebratory golden key light
  [1.0, 2.26],
];

// Subtle chapter sky fill intensity [0..1]
const CHAPTER_HEMI_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0.0, 1.04],
  [0.21, 1.06],
  [0.39, 1.03],
  [0.58, 1.05],
  [0.77, 0.96],
  [0.95, 1.08],
  [1.0, 1.08],
];

function updateDaytimeAtmosphere() {
  skyState.top.set(STREET_PALETTE.skyBlue);
  skyState.horizon.set(STREET_PALETTE.skyCream);
  skyState.bottom.set(STREET_PALETTE.earthGround);
  skyState.sun.set(STREET_PALETTE.sunWarm);
  rimUniforms.uRimColor.value.set("#FFE8C6");
  rimUniforms.uRimStrength.value = 0.16;
  skyState.sunDir.set(0.36, 0.42, -0.82).normalize();
  skyState.dawn = 1;
  skyState.night = 0;
}

/** Crisp procedural daytime sky dome (CanvasTexture gradient prevents double tone-mapping greying) */
function DaytimeSkyDome() {
  const { mat, sunMat } = useMemo(() => {
    const skyM = getCachedStandardMaterial("world:skyDomeMat", () => {
      const canvas = document.createElement("canvas");
      canvas.width = 4;
      canvas.height = 256;
      const ctx = canvas.getContext("2d")!;
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, "#1D5FB2"); // Crisp upper afternoon zenith
      grad.addColorStop(0.28, "#478FE0"); // Vibrant mid-sky azure
      grad.addColorStop(0.46, "#96CEF5"); // Soft pastel lower sky
      grad.addColorStop(0.54, "#F3E8D2"); // Subtle warm sunlit horizon veil
      grad.addColorStop(0.68, "#DFD9CE"); // Soft desaturated below-horizon mist
      grad.addColorStop(1.0, "#C4B294");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 4, 256);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;

      return new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      });
    }) as THREE.MeshBasicMaterial;

    const sMat = getCachedStandardMaterial("world:sunSpriteMat", () => {
      const sunCanvas = document.createElement("canvas");
      sunCanvas.width = 128;
      sunCanvas.height = 128;
      const sctx = sunCanvas.getContext("2d")!;
      const sgrad = sctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      sgrad.addColorStop(0, "rgba(255,252,235,1)");
      sgrad.addColorStop(0.25, "rgba(255,242,200,0.65)");
      sgrad.addColorStop(1, "rgba(255,242,200,0)");
      sctx.fillStyle = sgrad;
      sctx.fillRect(0, 0, 128, 128);
      const sunTex = new THREE.CanvasTexture(sunCanvas);
      sunTex.colorSpace = THREE.SRGBColorSpace;

      return new THREE.SpriteMaterial({
        map: sunTex,
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      });
    }) as THREE.SpriteMaterial;

    return { mat: skyM, sunMat: sMat };
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ camera }) => {
    groupRef.current?.position.copy(camera.position);
  });

  const sunPos = useMemo(
    () => new THREE.Vector3(0.36, 0.42, -0.82).normalize().multiplyScalar(820),
    []
  );

  return (
    <group ref={groupRef}>
      <mesh material={mat} renderOrder={-10}>
        <sphereGeometry args={[920, 28, 18]} />
      </mesh>
      <sprite position={sunPos} scale={[160, 160, 1]} material={sunMat} renderOrder={-9} />
    </group>
  );
}

function ProceduralClouds() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);
  const clouds = useMemo(() => {
    const rand = seededRandom(31);
    const puffs: { basePos: THREE.Vector3; scale: THREE.Vector3; drift: number; phase: number }[] = [];

    for (let c = 0; c < 30; c++) {
      const cx = (rand() - 0.5) * 360;
      const cy = 44 + rand() * 34;
      const cz = 60 - rand() * 420;
      const drift = 0.35 + rand() * 0.55;
      const puffCount = 3 + Math.floor(rand() * 3);

      for (let p = 0; p < puffCount; p++) {
        puffs.push({
          basePos: new THREE.Vector3(
            cx + (p - puffCount / 2) * 5.2 + (rand() - 0.5) * 2,
            cy + (p % 2 === 0 ? 1.5 : 0) + (rand() - 0.5) * 1.5,
            cz + (rand() - 0.5) * 4
          ),
          scale: new THREE.Vector3(5.8 + rand() * 4.5, 2.8 + rand() * 2.2, 4.2 + rand() * 3.2),
          drift,
          phase: rand() * 6.28,
        });
      }
    }
    return puffs;
  }, []);

  const mat = useMemo(
    () =>
      getCachedStandardMaterial("world:cloudMat", () =>
        new THREE.MeshBasicMaterial({
          color: "#FFFFFF",
          transparent: true,
          opacity: 0.88,
          fog: false,
          toneMapped: false,
        })
      ),
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    clouds.forEach((p, idx) => {
      dummy.position.copy(p.basePos);
      dummy.scale.copy(p.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingBox();
    inst.computeBoundingSphere();
    inst.boundingBox?.expandByScalar(8);
    if (inst.boundingSphere) inst.boundingSphere.radius += 8;
  }, [clouds, dummy]);

  useFrame(() => {
    const inst = meshRef.current;
    if (!inst || envAnim.tierBlend <= 0.005) return;

    const t = envAnim.time;
    const count = envAnim.tier === "low" ? Math.min(clouds.length, 40) : clouds.length;
    for (let idx = 0; idx < count; idx++) {
      const p = clouds[idx];
      dummy.position.set(
        p.basePos.x + Math.sin(t * 0.04 * p.drift + p.phase) * 6.5,
        p.basePos.y + Math.cos(t * 0.12 + p.phase) * 0.35,
        p.basePos.z
      );
      dummy.scale.copy(p.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    recordEnvMetric("clouds", count, 0, 0);
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, mat, clouds.length]} frustumCulled={!debugCulling}>
      <dodecahedronGeometry args={[1, 1]} />
    </instancedMesh>
  );
}

/** Instanced masonry compound walls connecting street gaps & town plots */
function CompoundWalls() {
  const wallRef = useRef<THREE.InstancedMesh>(null);
  const copingRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  const items = useMemo(() => {
    const dummy = new THREE.Object3D();
    const wallMats: { mat: THREE.Matrix4; color: THREE.Color }[] = [];
    const copingMats: THREE.Matrix4[] = [];

    const wallCols = [
      new THREE.Color(STREET_PALETTE.whiteWash),
      new THREE.Color(STREET_PALETTE.sandstone),
      new THREE.Color("#E8CFAF"),
    ];

    // Connect gaps along street corridor & outer avenue blocks
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.5) / steps;
      // Leave open at plazas & alley entrances
      if (isPlazaZone(u)) continue;
      if (
        Math.abs(u - 0.115) < 0.015 ||
        Math.abs(u - 0.29) < 0.015 ||
        Math.abs(u - 0.475) < 0.015 ||
        Math.abs(u - 0.675) < 0.015 ||
        Math.abs(u - 0.86) < 0.015
      ) {
        continue;
      }

      const yaw = trackYaw(u);
      for (const side of [-1, 1]) {
        const pos = trackPoint(u, side * 11.4, 0.14);
        dummy.position.set(pos.x, pos.y + 0.72, pos.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(0.38, 1.44, 5.2);
        dummy.updateMatrix();
        wallMats.push({ mat: dummy.matrix.clone(), color: wallCols[i % wallCols.length] });

        dummy.position.set(pos.x, pos.y + 1.5, pos.z);
        dummy.scale.set(0.52, 0.14, 5.3);
        dummy.updateMatrix();
        copingMats.push(dummy.matrix.clone());
      }
    }

    return { wallMats, copingMats };
  }, []);

  useLayoutEffect(() => {
    if (!wallRef.current || !copingRef.current) return;
    items.wallMats.forEach((w, i) => {
      wallRef.current!.setMatrixAt(i, w.mat);
      wallRef.current!.setColorAt(i, w.color);
    });
    items.copingMats.forEach((m, i) => copingRef.current!.setMatrixAt(i, m));
    wallRef.current.instanceMatrix.needsUpdate = true;
    if (wallRef.current.instanceColor) wallRef.current.instanceColor.needsUpdate = true;
    copingRef.current.instanceMatrix.needsUpdate = true;
    wallRef.current.computeBoundingBox();
    wallRef.current.computeBoundingSphere();
    copingRef.current.computeBoundingBox();
    copingRef.current.computeBoundingSphere();
  }, [items]);

  const whiteMat = getToonMaterial("#ffffff", { rim: false });
  const terracottaMat = getToonMaterial(STREET_PALETTE.terracotta, { rim: false });

  return (
    <group>
      <instancedMesh ref={wallRef} args={[undefined, whiteMat, items.wallMats.length]} frustumCulled={!debugCulling}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={copingRef} args={[undefined, terracottaMat, items.copingMats.length]} frustumCulled={!debugCulling}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  );
}

/** Dense layered Indian residential/commercial town blocks & multi-cluster instanced trees */
function BackgroundNeighbourhoodsAndTrees() {
  const houseRef = useRef<THREE.InstancedMesh>(null);
  const parapetRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const hillRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  const { houses, parapets, roofs, trunks, canopies, hills } = useMemo(() => {
    const rand = seededRandom(99);
    const dummy = new THREE.Object3D();

    const houseList: { mat: THREE.Matrix4; color: THREE.Color }[] = [];
    const parapetList: { mat: THREE.Matrix4; color: THREE.Color }[] = [];
    const roofList: { mat: THREE.Matrix4; color: THREE.Color }[] = [];
    const trunkList: THREE.Matrix4[] = [];
    const canopyList: { mat: THREE.Matrix4; color: THREE.Color }[] = [];
    const hillList: { mat: THREE.Matrix4; color: THREE.Color }[] = [];

    const wallColors = [
      STREET_PALETTE.whiteWash,
      STREET_PALETTE.ochreWall,
      STREET_PALETTE.sageWall,
      STREET_PALETTE.blushWall,
      STREET_PALETTE.terracotta,
      STREET_PALETTE.sandstone,
      STREET_PALETTE.teal,
      "#DFC8A6",
    ].map((c) => new THREE.Color(c));

    const trimColors = [
      STREET_PALETTE.cream,
      STREET_PALETTE.terracotta,
      STREET_PALETTE.mustard,
      STREET_PALETTE.teal,
    ].map((c) => new THREE.Color(c));

    const leafColors = [
      new THREE.Color(STREET_PALETTE.leafGreen),
      new THREE.Color(STREET_PALETTE.leafLight),
      new THREE.Color("#4B8746"),
      new THREE.Color(STREET_PALETTE.gulmohar),
    ];

    const hillCols = [new THREE.Color("#8DA894"), new THREE.Color("#7E9887"), new THREE.Color("#9BB094")];

    const pushBuilding = (x: number, y: number, z: number, rotY: number, w: number, h: number, d: number, idx: number) => {
      dummy.position.set(x, y + h / 2, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      houseList.push({ mat: dummy.matrix.clone(), color: wallColors[idx % wallColors.length] });

      dummy.position.set(x, y + h + 0.25, z);
      dummy.scale.set(w + 0.3, 0.5, d + 0.3);
      dummy.updateMatrix();
      parapetList.push({ mat: dummy.matrix.clone(), color: trimColors[idx % trimColors.length] });

      if (idx % 3 === 0) {
        dummy.position.set(x, y + h + 1.15, z);
        dummy.rotation.set(0, rotY + Math.PI / 4, 0);
        dummy.scale.set(Math.max(w, d) * 0.72, 1.4, Math.max(w, d) * 0.72);
        dummy.updateMatrix();
        roofList.push({ mat: dummy.matrix.clone(), color: trimColors[(idx + 1) % trimColors.length] });
      }
    };

    // 1. Mid-ground & deep neighbourhood blocks along both sides of the street (|lat| = 17..92)
    for (let i = 0; i < 165; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const u = i / 165;
      const lat = side * (17.5 + rand() * 72);
      const base = trackPoint(u, lat, -0.05);
      const w = 5.4 + rand() * 5.6;
      const d = 4.8 + rand() * 4.5;
      const h = 4.6 + rand() * 8.2;
      pushBuilding(base.x, base.y, base.z, trackYaw(u) + (rand() > 0.5 ? 0 : Math.PI / 2), w, h, d, i);
    }

    // 2. Town blocks extending behind Start (z = +16..+65) and behind Finale (z = -296..-355)
    for (let i = 0; i < 48; i++) {
      const isStart = i < 24;
      const side = i % 2 === 0 ? -1 : 1;
      const lat = side * (16 + rand() * 54);
      const z = isStart ? 14 + rand() * 50 : -295 - rand() * 55;
      const y = isStart ? 0 : 2;
      const w = 5.5 + rand() * 5.2;
      const d = 5.0 + rand() * 4.2;
      const h = 4.5 + rand() * 7.5;
      pushBuilding(lat, y, z, rand() > 0.5 ? 0 : Math.PI / 2, w, h, d, i + 170);
    }

    // 3. Multi-cluster layered background trees (3 irregular canopy clusters per tree!)
    const pushLayeredTree = (bx: number, by: number, bz: number, s: number, idx: number) => {
      dummy.position.set(bx, by + 1.55 * s, bz);
      dummy.rotation.set(0, rand() * 3, 0);
      dummy.scale.set(0.24 * s, 3.1 * s, 0.24 * s);
      dummy.updateMatrix();
      trunkList.push(dummy.matrix.clone());

      const isGul = idx % 5 === 0;
      const offsets: [number, number, number, number][] = [
        [0, 3.35, 0, 1.45],
        [-0.85, 3.05, 0.45, 1.12],
        [0.85, 3.15, -0.4, 1.15],
      ];
      offsets.forEach(([ox, oy, oz, r], oi) => {
        dummy.position.set(bx + ox * s, by + oy * s, bz + oz * s);
        dummy.rotation.set(rand(), rand(), rand());
        dummy.scale.set(r * s, r * 0.78 * s, r * s);
        dummy.updateMatrix();
        canopyList.push({
          mat: dummy.matrix.clone(),
          color: isGul && oi > 0 ? leafColors[3] : leafColors[(idx + oi) % 3],
        });
      });
    };

    for (let i = 0; i < 110; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const u = rand();
      const lat = side * (14.5 + rand() * 58);
      const base = trackPoint(u, lat, -0.04);
      pushLayeredTree(base.x, base.y, base.z, 0.85 + rand() * 0.65, i);
    }
    for (let i = 0; i < 24; i++) {
      const isStart = i < 12;
      const side = i % 2 === 0 ? -1 : 1;
      const lat = side * (10 + rand() * 44);
      const z = isStart ? 12 + rand() * 46 : -296 - rand() * 48;
      pushLayeredTree(lat, isStart ? 0 : 2, z, 0.9 + rand() * 0.55, i + 120);
    }

    // 4. Distant hazy green-blue hills encircling the town
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const dist = 200 + rand() * 70;
      const x = Math.cos(a) * dist;
      const z = -140 + Math.sin(a) * dist * 1.2;
      const r = 34 + rand() * 32;
      const h = 14 + rand() * 20;

      dummy.position.set(x, -1.0, z);
      dummy.rotation.set(0, rand() * 3, 0);
      dummy.scale.set(r, h, r * 0.85);
      dummy.updateMatrix();
      hillList.push({ mat: dummy.matrix.clone(), color: hillCols[i % hillCols.length] });
    }

    return {
      houses: houseList,
      parapets: parapetList,
      roofs: roofList,
      trunks: trunkList,
      canopies: canopyList,
      hills: hillList,
    };
  }, []);

  useLayoutEffect(() => {
    if (
      !houseRef.current ||
      !parapetRef.current ||
      !roofRef.current ||
      !trunkRef.current ||
      !canopyRef.current ||
      !hillRef.current
    )
      return;

    houses.forEach((h, i) => {
      houseRef.current!.setMatrixAt(i, h.mat);
      houseRef.current!.setColorAt(i, h.color);
    });
    houseRef.current.instanceMatrix.needsUpdate = true;
    if (houseRef.current.instanceColor) houseRef.current.instanceColor.needsUpdate = true;
    houseRef.current.computeBoundingBox();
    houseRef.current.computeBoundingSphere();

    parapets.forEach((p, i) => {
      parapetRef.current!.setMatrixAt(i, p.mat);
      parapetRef.current!.setColorAt(i, p.color);
    });
    parapetRef.current.instanceMatrix.needsUpdate = true;
    if (parapetRef.current.instanceColor) parapetRef.current.instanceColor.needsUpdate = true;
    parapetRef.current.computeBoundingBox();
    parapetRef.current.computeBoundingSphere();

    roofs.forEach((r, i) => {
      roofRef.current!.setMatrixAt(i, r.mat);
      roofRef.current!.setColorAt(i, r.color);
    });
    roofRef.current.instanceMatrix.needsUpdate = true;
    if (roofRef.current.instanceColor) roofRef.current.instanceColor.needsUpdate = true;
    roofRef.current.computeBoundingBox();
    roofRef.current.computeBoundingSphere();

    trunks.forEach((m, i) => trunkRef.current!.setMatrixAt(i, m));
    trunkRef.current.instanceMatrix.needsUpdate = true;
    trunkRef.current.computeBoundingBox();
    trunkRef.current.computeBoundingSphere();

    canopies.forEach((c, i) => {
      canopyRef.current!.setMatrixAt(i, c.mat);
      canopyRef.current!.setColorAt(i, c.color);
    });
    canopyRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
    canopyRef.current.computeBoundingBox();
    canopyRef.current.computeBoundingSphere();

    hills.forEach((h, i) => {
      hillRef.current!.setMatrixAt(i, h.mat);
      hillRef.current!.setColorAt(i, h.color);
    });
    hillRef.current.instanceMatrix.needsUpdate = true;
    if (hillRef.current.instanceColor) hillRef.current.instanceColor.needsUpdate = true;
    hillRef.current.computeBoundingBox();
    hillRef.current.computeBoundingSphere();
  }, [houses, parapets, roofs, trunks, canopies, hills]);

  const whiteMat = getToonMaterial("#ffffff", { rim: false });
  const trunkMat = getToonMaterial(STREET_PALETTE.woodTeak, { rim: false });

  // Dedicated GPU vertex-shader wind material for all 402 instanced background tree canopies (1 draw call!)
  const canopyWindMat = useMemo(
    () =>
      getCachedStandardMaterial("world:canopyWindMatV1", () => {
        const mat = whiteMat.clone();
        mat.customProgramCacheKey = () => "envCanopyWindToonV1";
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uEnvTime = envAnim.shaderUniforms.uEnvTime;
          shader.uniforms.uEnvWind = envAnim.shaderUniforms.uEnvWind;
          shader.uniforms.uEnvStrength = envAnim.shaderUniforms.uEnvStrength;
          shader.vertexShader =
            `
        uniform float uEnvTime;
        uniform vec3 uEnvWind;
        uniform float uEnvStrength;
      \n` + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 instW = vec3(instanceMatrix[3].xyz);
          float wPhase = dot(instW.xz, uEnvWind.xz) * 0.28 + instW.x * 0.13;
          float topMask = max(transformed.y + 0.35, 0.0);
          float wWave = sin(uEnvTime * 1.4 + wPhase) + 0.28 * cos(uEnvTime * 2.9 + wPhase * 1.3);
          transformed.x += wWave * 0.08 * uEnvStrength * uEnvWind.x * topMask;
          transformed.z += wWave * 0.08 * uEnvStrength * uEnvWind.z * topMask;
        #endif
        `
          );
        };
        return mat;
      }),
    [whiteMat]
  );

  useFrame(() => {
    if (envAnim.tier !== "low" && envAnim.tierBlend > 0.005) {
      recordEnvMetric("bg-tree-shader", canopies.length, 0, 0);
    }
  });

  return (
    <group>
      <instancedMesh ref={houseRef} args={[undefined, whiteMat, houses.length]} frustumCulled={!debugCulling}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={parapetRef} args={[undefined, whiteMat, parapets.length]} frustumCulled={!debugCulling}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, whiteMat, roofs.length]} frustumCulled={!debugCulling}>
        <cylinderGeometry args={[0.22, 1, 1, 4]} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, trunkMat, trunks.length]} frustumCulled={!debugCulling}>
        <cylinderGeometry args={[0.7, 1, 1, 6]} />
      </instancedMesh>
      <instancedMesh ref={canopyRef} args={[undefined, canopyWindMat, canopies.length]} frustumCulled={!debugCulling}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <instancedMesh ref={hillRef} args={[undefined, whiteMat, hills.length]} frustumCulled={!debugCulling}>
        <coneGeometry args={[1, 1, 7]} />
      </instancedMesh>
    </group>
  );
}

/** Foreground houses, shops, trees, and festival bunting framing the Start (z>8) & Finish (z<-290) avenues */
function StartAndEndTownFraming() {
  return (
    <group>
      {/* Start Avenue (behind z=8) so opening camera looks into a rich Indian street */}
      {[15, 23, 32].map((z, idx) => (
        <group key={`start-${z}`}>
          <StreetBuilding
            position={[-10.2, 0.16, z]}
            rotationY={Math.PI / 2}
            width={5.6}
            floors={idx === 1 ? 3 : 2}
            styleVariant={idx === 0 ? "heritage" : "market"}
            wallColor={BUILDING_PALETTES[(idx + 1) % BUILDING_PALETTES.length].wall}
            trimColor={STREET_PALETTE.cream}
            accentColor={STREET_PALETTE.vermilion}
            hasSlopedRoof={idx === 2}
            hasBougainvillea
            shopCategory={idx === 0 ? "kirana" : "flowers"}
            shopTitle={idx === 0 ? "LAKSHMI KIRANA" : "JASMINES & GARLANDS"}
            shopTamil={idx === 0 ? "மளிகை" : "பூக்கடை"}
            shopSubtitle="WELCOME"
          />
          <StreetBuilding
            position={[10.2, 0.16, z]}
            rotationY={-Math.PI / 2}
            width={5.6}
            floors={idx === 0 ? 2 : 3}
            styleVariant={idx === 1 ? "commercial" : "traditional"}
            wallColor={BUILDING_PALETTES[(idx + 4) % BUILDING_PALETTES.length].wall}
            trimColor={STREET_PALETTE.cream}
            accentColor={STREET_PALETTE.mustard}
            hasWaterTank={idx === 1}
            hasVerticalPipe
            shopCategory={idx === 1 ? "bakery" : "textiles"}
            shopTitle={idx === 1 ? "ROYAL BAKERY" : "SILK HOUSE"}
            shopSubtitle="EST. 1994"
          />
          <BuntingString start={[-7.2, 6.4, z]} end={[7.2, 6.4, z]} phase={idx} />
        </group>
      ))}
      <StreetTree position={[-9.2, 0.08, 19.5]} variant="gulmohar" scale={1.1} />
      <StreetTree position={[9.2, 0.08, 27.5]} variant="ashoka" scale={1.15} />

      {/* Finale Avenue behind UTSAV FINALE STAGE (z < -296) */}
      {[-302, -312, -324].map((z, idx) => (
        <group key={`end-${z}`}>
          <StreetBuilding
            position={[-11.0, 2.16, z]}
            rotationY={Math.PI / 2}
            width={6.0}
            floors={2}
            styleVariant="traditional"
            wallColor={BUILDING_PALETTES[(idx + 2) % BUILDING_PALETTES.length].wall}
            trimColor={STREET_PALETTE.cream}
            accentColor={STREET_PALETTE.mustard}
            hasSlopedRoof={idx % 2 === 0}
            hasShop={false}
          />
          <StreetBuilding
            position={[11.0, 2.16, z]}
            rotationY={-Math.PI / 2}
            width={6.0}
            floors={3}
            styleVariant="heritage"
            wallColor={BUILDING_PALETTES[(idx + 5) % BUILDING_PALETTES.length].wall}
            trimColor={STREET_PALETTE.cream}
            accentColor={STREET_PALETTE.raniPink}
            hasWaterTank
            hasShop={false}
          />
        </group>
      ))}
      <StreetTree position={[-9.8, 2.08, -307]} variant="neem" scale={1.15} />
      <StreetTree position={[9.8, 2.08, -318]} variant="gulmohar" scale={1.15} />
    </group>
  );
}

const STREET_SHOP_PROFILES: ReadonlyArray<{
  title: string;
  subtitle: string;
  tamil?: string;
  category: ShopCategory;
  style: BuildingStyle;
}> = [
  { title: "PREETHI BAKES", subtitle: "FRESH BUN & PUFFS", category: "bakery", style: "market" },
  { title: "DEVI FLOWERS", subtitle: "GARLANDS & PETALS", tamil: "பூக்கடை", category: "flowers", style: "traditional" },
  { title: "MURUGAN KIRANA", subtitle: "SPICES & PROVISIONS", tamil: "மளிகை கடை", category: "kirana", style: "market" },
  { title: "MEGALA TEXTILES", subtitle: "SILK & COTTON", tamil: "ஜவுளி கடை", category: "textiles", style: "heritage" },
  { title: "MASALA CAFÉ", subtitle: "HOT DOSA & CHAAT", tamil: "சுவை உணவகம்", category: "streetfood", style: "market" },
  { title: "ANNA BOOK DEPOT", subtitle: "NOTES & ZINES", category: "books", style: "commercial" },
  { title: "PAAPPA SOUND SERVICE", subtitle: "CASSETTES & VINYL", category: "records", style: "market" },
  { title: "MOORTHY ANNA PALA KADAI", subtitle: "MANGO & LIME", category: "juice", style: "commercial" },
  { title: "NAVRANG SWEETS", subtitle: "JALEBI & LADDU", category: "bakery", style: "heritage" },
  { title: "DESI GENERAL", subtitle: "OPEN DAILY", category: "shutter", style: "commercial" },
];

interface CorridorBuildingPlacement extends StreetBuildingProps {
  key: string;
}

function StreetBuildingsAlleyPropsAndBunting() {
  const { buildings, chaiApproachBuildings, buntings, murals, trees } = useMemo(() => {
    const rand = seededRandom(207);
    const list: CorridorBuildingPlacement[] = [];
    const chaiList: CorridorBuildingPlacement[] = [];
    const spanList: {
      a: [number, number, number];
      b: [number, number, number];
      phase: number;
      type: "bunting" | "marigold" | "lights";
    }[] = [];
    const muralList: { pos: [number, number, number]; rotY: number; variant: number }[] = [];
    const treeList: { pos: [number, number, number]; variant: "neem" | "gulmohar" | "ashoka"; scale: number }[] = [];

    const blocks: [number, number, number][] = [
      [0.052, 0.10, 2],
      [0.128, 0.162, 2],
      [0.258, 0.28, 1],
      [0.304, 0.336, 2],
      [0.438, 0.465, 1],
      [0.488, 0.512, 1],
      [0.638, 0.664, 1],
      [0.688, 0.712, 1],
      [0.818, 0.848, 1],
      [0.874, 0.908, 2],
    ];

    let shopIdx = 0;
    const lastPosBySide: Record<-1 | 1, THREE.Vector3 | null> = { "-1": null, "1": null };

    for (const [uStart, uEnd, count] of blocks) {
      const isChaiApproachBlock = uStart === 0.128 && uEnd === 0.162;
      for (let i = 0; i < count; i++) {
        const u = uStart + ((i + 0.5) / count) * (uEnd - uStart);

        for (const side of [-1, 1] as const) {
          const pal = BUILDING_PALETTES[(shopIdx + (side > 0 ? 2 : 0)) % BUILDING_PALETTES.length];
          const prof = STREET_SHOP_PROFILES[shopIdx % STREET_SHOP_PROFILES.length];
          const width = 4.9 + (shopIdx % 3 === 0 ? 0.8 : shopIdx % 2 === 0 ? 0.4 : 0);
          const staggerLat = 9.9 + (rand() - 0.5) * 0.7;
          const { pos, rotY } = streetSidePlacement(u, side, staggerLat, 0.16);
          const posVec = new THREE.Vector3(pos[0], pos[1], pos[2]);

          const prev = lastPosBySide[side];
          if (prev && prev.distanceTo(posVec) < width + 0.85) {
            shopIdx++;
            continue;
          }
          lastPosBySide[side] = posVec;

          const floors = ((shopIdx + i) % 3 === 0 ? 3 : (shopIdx + i) % 2 === 0 ? 2 : 1) as 1 | 2 | 3;

          const targetList = isChaiApproachBlock ? chaiList : list;
          targetList.push({
            key: `b-${u.toFixed(3)}-${side}`,
            position: pos,
            rotationY: rotY,
            width,
            depth: 4.8,
            floors,
            styleVariant: prof.style,
            wallColor: pal.wall,
            trimColor: pal.trim,
            shutterColor: pal.shutter,
            accentColor: pal.accent,
            useBrick: shopIdx % 5 === 2,
            hasBalcony: floors >= 2,
            hasWaterTank: floors >= 2 && rand() > 0.4,
            hasSlopedRoof: floors <= 2 && shopIdx % 4 === 1,
            hasVerticalPipe: shopIdx % 2 === 0,
            hasPorchColonnade: shopIdx % 4 === 3,
            hasBougainvillea: rand() > 0.5,
            hasExternalStairs: floors === 2 && prof.style === "market" && rand() > 0.5,
            hasShop: shopIdx % 4 !== 3,
            shopCategory: prof.category,
            shopTitle: prof.title,
            shopSubtitle: prof.subtitle,
            shopTamil: prof.tamil,
          });
          shopIdx++;
        }

        if (!isChaiApproachBlock || !ENABLE_CHAI_CORNER_HYBRID) {
          const pL = trackPoint(u, -7.2, 6.2 + (i % 2) * 0.45);
          const pR = trackPoint(u, 7.2, 6.2 + (i % 2) * 0.45);
          spanList.push({
            a: [pL.x, pL.y, pL.z],
            b: [pR.x, pR.y, pR.z],
            phase: shopIdx * 0.4,
            type: i === 1 ? "marigold" : shopIdx % 3 === 0 ? "lights" : "bunting",
          });
        }
      }
    }

    const alleyUs = [0.115, 0.29, 0.475, 0.675, 0.86];
    const variants: ("neem" | "gulmohar" | "ashoka")[] = ["gulmohar", "neem", "ashoka"];
    alleyUs.forEach((au, idx) => {
      const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
      const mp = trackPoint(au - 0.008, side * 12.6, 2.2);
      muralList.push({
        pos: [mp.x, mp.y, mp.z],
        rotY: inwardRoadYaw(au - 0.008, side),
        variant: idx,
      });

      const tp = trackPoint(au + 0.006, idx % 2 === 0 ? 9.5 : -9.5, 0.08);
      treeList.push({
        pos: [tp.x, tp.y, tp.z],
        variant: variants[idx % variants.length],
        scale: 0.98 + (idx % 3) * 0.1,
      });
    });

    return { buildings: list, chaiApproachBuildings: chaiList, buntings: spanList, murals: muralList, trees: treeList };
  }, []);

  const proceduralChaiApproachFallback = (
    <group>
      {chaiApproachBuildings.map(({ key, ...props }) => (
        <StreetBuilding key={key} {...props} />
      ))}
    </group>
  );

  return (
    <group>
      {buildings.map(({ key, ...props }) => (
        <StreetBuilding key={key} {...props} />
      ))}
      {ENABLE_CHAI_CORNER_HYBRID ? (
        <ChaiApproachHybridBuildings fallback={proceduralChaiApproachFallback} />
      ) : (
        proceduralChaiApproachFallback
      )}
      {buntings.map((sp, i) =>
        sp.type === "marigold" ? (
          <MarigoldGarland key={i} start={sp.a} end={sp.b} phase={sp.phase} />
        ) : sp.type === "lights" ? (
          <FairyLightString key={i} start={sp.a} end={sp.b} />
        ) : (
          <BuntingString key={i} start={sp.a} end={sp.b} phase={sp.phase} />
        )
      )}
      {murals.map((m, i) => (
        <WallMuralPanel key={i} position={m.pos} rotationY={m.rotY} variant={m.variant} />
      ))}
      {trees.map((t, i) => (
        <StreetTree key={i} position={t.pos} variant={t.variant} scale={t.scale} />
      ))}
    </group>
  );
}

/** Optional high-tier distant birds soaring softly high above the bazaar skyline (1 draw call) */
function DistantBirds() {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const birdCount = 10;
  const birds = useMemo(() => {
    const rand = seededRandom(505);
    return Array.from({ length: birdCount }, (_, i) => ({
      cx: (rand() - 0.5) * 80,
      cy: 26 + rand() * 14,
      cz: -20 - i * 26 - rand() * 14,
      radius: 10 + rand() * 14,
      speed: 0.22 + rand() * 0.16,
      phase: rand() * 6.28,
    }));
  }, []);

  const birdGeo = useMemo(
    () =>
      getCachedStreetGeometry("world:birdGeo", () => {
        const g = new THREE.BufferGeometry();
        const verts = new Float32Array([
          -0.45, 0.12, -0.08, 0, 0, 0.18, 0, 0, -0.1,
          0, 0, 0.18, 0.45, 0.12, -0.08, 0, 0, -0.1,
        ]);
        g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
        g.computeVertexNormals();
        return g;
      }),
    []
  );
  const birdMat = useMemo(
    () =>
      getCachedStandardMaterial("world:birdMat", () =>
        new THREE.MeshBasicMaterial({ color: STREET_PALETTE.charcoal, side: THREE.DoubleSide })
      ),
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const inst = instRef.current;
    if (!inst) return;
    const show = envAnim.tier === "high" && envAnim.enabled;
    inst.visible = show;
    if (!show) return;

    const t = envAnim.time;
    birds.forEach((b, i) => {
      const a = t * b.speed + b.phase;
      const x = b.cx + Math.cos(a) * b.radius;
      const z = b.cz + Math.sin(a) * b.radius;
      const flap = 0.65 + 0.45 * Math.sin(t * 7.5 + b.phase);
      dummy.position.set(x, b.cy + Math.sin(a * 2) * 0.8, z);
      dummy.rotation.set(0, -a, Math.sin(a) * 0.12);
      dummy.scale.set(1, flap, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    recordEnvMetric("distant-birds", birdCount, 0, 1);
  });

  return <instancedMesh ref={instRef} args={[birdGeo, birdMat, birdCount]} frustumCulled={false} />;
}

export default function IndianStreetWorld({
  qualityTier = "high",
  envTier,
  gfxPolishEnabled = true,
}: {
  qualityTier?: "high" | "low";
  envTier?: EnvQualityTier;
  gfxPolishEnabled?: boolean;
}) {
  const resolvedEnvTier: EnvQualityTier = envTier ?? (qualityTier === "low" ? "low" : "high");
  const scene = useThree((s) => s.scene);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const fog = useMemo(() => new THREE.Fog("#EAE3D6", 72, 252), []);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useFrame(({ camera, clock }, delta) => {
    stepEnvironmentController(camera, delta, resolvedEnvTier, pageVisible);
    updateDaytimeAtmosphere();

    gfxPolish.enabled = gfxPolishEnabled;
    gfxPolish.charRimUniforms.uCharRimStrength.value = gfxPolishEnabled ? 0.22 : 0.0;
    rimUniforms.uRimStrength.value = gfxPolishEnabled ? 0.2 : 0.16;

    scene.fog = fog;
    if (gfxPolishEnabled) {
      fog.color.copy(fogPolishColor);
      fog.near = 74;
      fog.far = 252;
    } else {
      fog.color.copy(fogBaseColor);
      fog.near = 105;
      fog.far = 300;
    }
    trackShaderUniforms.uTime.value = clock.elapsedTime;

    const p = storyState.p;
    if (hemiRef.current) {
      if (gfxPolishEnabled) {
        hemiRef.current.color.set("#BBE2FF");
        hemiRef.current.groundColor.set("#B69374");
        hemiRef.current.intensity = sampleCurve(CHAPTER_HEMI_CURVE, p);
      } else {
        hemiRef.current.color.set("#D6ECFF");
        hemiRef.current.groundColor.set("#9C866E");
        hemiRef.current.intensity = 0.95;
      }
    }

    if (dirRef.current) {
      if (gfxPolishEnabled) {
        dirRef.current.color.copy(sunHighlightColor);
        dirRef.current.intensity = sampleCurve(CHAPTER_SUN_CURVE, p);
        dirRef.current.position.copy(storyState.focus).add(lightOffset.set(22, 29, 14));
      } else {
        dirRef.current.color.copy(sunBaseColor);
        dirRef.current.intensity = 2.05;
        dirRef.current.position.copy(storyState.focus).add(lightOffset.set(24, 34, 18));
      }
      dirRef.current.target.position.copy(storyState.focus);
      dirRef.current.target.updateMatrixWorld();
    }
  });

  const shadowMapSize = 1024;
  const castShadows = qualityTier === "high";

  return (
    <>
      <hemisphereLight ref={hemiRef} intensity={1.04} />
      <directionalLight
        ref={dirRef}
        intensity={2.18}
        castShadow={castShadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={gfxPolishEnabled ? -0.00035 : -0.0006}
        shadow-normalBias={gfxPolishEnabled ? 0.024 : 0}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={2}
        shadow-camera-far={95}
      />
      <ambientLight intensity={gfxPolishEnabled ? 0.24 : 0.22} color="#F4F8FF" />

      <DaytimeSkyDome />
      <ProceduralClouds />
      <DistantBirds />
      <AfternoonDustMotes />
      <StreetCorridor />
      <CompoundWalls />
      <BackgroundNeighbourhoodsAndTrees />
      <StartAndEndTownFraming />
      <StreetBuildingsAlleyPropsAndBunting />
    </>
  );
}
