"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getToonMaterial, seededRandom } from "../RelayTrack";
import {
  getCachedStandardMaterial,
  getRangoliTexture,
} from "../textures/proceduralTextures";
import { getCachedStreetGeometry } from "./streetGeometry";
import { STREET_PALETTE } from "./streetPalette";
import { isDebugCullingEnabled } from "./streetPlacement";
import {
  camDistSqTo,
  envAnim,
  recordEnvMetric,
  spatialFalloff,
} from "./streetEnvironmentAnim";

const FLAG_COLORS = [
  STREET_PALETTE.vermilion,
  STREET_PALETTE.mustard,
  STREET_PALETTE.raniPink,
  STREET_PALETTE.teal,
  STREET_PALETTE.cream,
].map((c) => new THREE.Color(c));

let sharedFlagGeo: THREE.ConeGeometry | null = null;
function getTopAnchoredFlagGeo(): THREE.ConeGeometry {
  if (!sharedFlagGeo) {
    // Tip points down (-Y), flat base sits exactly at y = 0 so cord attachment never detaches
    sharedFlagGeo = new THREE.ConeGeometry(0.16, 0.34, 3);
    sharedFlagGeo.rotateX(Math.PI);
    sharedFlagGeo.translate(0, -0.17, 0);
    sharedFlagGeo.computeBoundingSphere();
  }
  return sharedFlagGeo;
}

let sharedToranDropGeo: THREE.ConeGeometry | null = null;
function getTopAnchoredToranGeo(): THREE.ConeGeometry {
  if (!sharedToranDropGeo) {
    sharedToranDropGeo = new THREE.ConeGeometry(0.11, 0.3, 4);
    sharedToranDropGeo.rotateX(Math.PI);
    sharedToranDropGeo.translate(0, -0.15, 0);
    sharedToranDropGeo.computeBoundingSphere();
  }
  return sharedToranDropGeo;
}

const scratchDummy = new THREE.Object3D();
const scratchColor = new THREE.Color();

/** Batched InstancedMesh festival bunting flags with wind-coherent flutter & spatial activation */
export function BuntingString({
  start,
  end,
  sag = 0.75,
  count = 14,
  phase = 0,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
  phase?: number;
}) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);
  const didInit = useRef(false);

  const { cordGeo, midPoint, spanRadius, flags } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const cordKey = `buntingCord:${start[0].toFixed(2)},${start[1].toFixed(2)},${start[2].toFixed(2)}:${end[0].toFixed(2)},${end[1].toFixed(2)},${end[2].toFixed(2)}:${sag}`;
    const cg = getCachedStreetGeometry(cordKey, () => new THREE.TubeGeometry(curve, 16, 0.02, 5, false));

    const tangent = b.clone().sub(a).normalize();
    const yaw = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;

    const list = Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const p = curve.getPoint(t);
      const spatialWave = (p.x * envAnim.windDirX + p.z * envAnim.windDirZ) * 0.42;
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        yaw,
        color: FLAG_COLORS[i % FLAG_COLORS.length],
        offset: i * 0.38 + spatialWave + phase,
      };
    });

    const radius = Math.max(a.distanceTo(b) * 0.65, 6);
    return { cordGeo: cg, midPoint: mid, spanRadius: radius, flags: list };
  }, [start, end, sag, count, phase]);

  useLayoutEffect(() => {
    const inst = instRef.current;
    if (!inst) return;
    flags.forEach((f, i) => {
      scratchDummy.position.set(f.x, f.y, f.z);
      scratchDummy.rotation.set(0, f.yaw, 0);
      scratchDummy.scale.setScalar(1);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
      inst.setColorAt(i, f.color);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.boundingSphere = new THREE.Sphere(midPoint.clone(), spanRadius);
    didInit.current = true;
  }, [flags, midPoint, spanRadius]);

  useFrame(() => {
    const inst = instRef.current;
    if (!inst || !didInit.current) return;
    const dSq = camDistSqTo(midPoint.x, midPoint.y, midPoint.z);
    const falloff = spatialFalloff(dSq, 34, 70);
    if (falloff <= 0 || envAnim.tierBlend <= 0.005) return;

    const t = envAnim.time;
    const amp = 0.2 * envAnim.windStrength * falloff;
    flags.forEach((f, i) => {
      const wave = Math.sin(t * 2.5 + f.offset) + 0.35 * Math.sin(t * 5.2 + f.offset * 1.4);
      scratchDummy.position.set(f.x, f.y, f.z);
      scratchDummy.rotation.set(amp * 0.55 * wave, f.yaw, amp * wave);
      scratchDummy.scale.setScalar(1);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    recordEnvMetric("flags", flags.length, 0, 0);
  });

  const cordMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const flagMat = getToonMaterial("#ffffff", { rim: false, side: THREE.DoubleSide });
  const flagGeo = useMemo(() => getTopAnchoredFlagGeo(), []);

  return (
    <group>
      <mesh geometry={cordGeo} material={cordMat} />
      <instancedMesh
        ref={instRef}
        args={[flagGeo, flagMat, flags.length]}
        frustumCulled={!debugCulling}
      />
    </group>
  );
}

/** Instanced draped marigold flower garland pinned at both endpoints */
export function MarigoldGarland({
  start,
  end,
  sag = 0.65,
  count = 15,
  phase = 0,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
  phase?: number;
}) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  const { midPoint, spanRadius, bulbs } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);

    const colLeaf = new THREE.Color(STREET_PALETTE.leafGreen);
    const colMarigold = new THREE.Color(STREET_PALETTE.marigold);
    const colMustard = new THREE.Color(STREET_PALETTE.mustard);

    const list = Array.from({ length: count }, (_, i) => {
      const t = i / Math.max(count - 1, 1);
      const p = curve.getPoint(t);
      // Parabolic sway factor = 0 at pinned ends (t=0,1), 1.0 at center
      const pin = 4 * t * (1 - t);
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        pin,
        color: i % 4 === 0 ? colLeaf : i % 2 === 0 ? colMarigold : colMustard,
        scale: i % 4 === 0 ? 0.72 : 1,
      };
    });

    return { midPoint: mid, spanRadius: Math.max(a.distanceTo(b) * 0.65, 5), bulbs: list };
  }, [start, end, sag, count]);

  useLayoutEffect(() => {
    const inst = instRef.current;
    if (!inst) return;
    bulbs.forEach((b, i) => {
      scratchDummy.position.set(b.x, b.y, b.z);
      scratchDummy.rotation.set(0, 0, 0);
      scratchDummy.scale.setScalar(b.scale);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
      inst.setColorAt(i, b.color);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.boundingSphere = new THREE.Sphere(midPoint.clone(), spanRadius);
  }, [bulbs, midPoint, spanRadius]);

  useFrame(() => {
    const inst = instRef.current;
    if (!inst) return;
    const dSq = camDistSqTo(midPoint.x, midPoint.y, midPoint.z);
    const falloff = spatialFalloff(dSq, 30, 64);
    if (falloff <= 0 || envAnim.tierBlend <= 0.005) return;

    const t = envAnim.time;
    const amp = 0.085 * envAnim.windStrength * falloff;
    bulbs.forEach((b, i) => {
      const sway = Math.sin(t * 1.9 + phase + i * 0.16) * b.pin * amp;
      scratchDummy.position.set(
        b.x + sway * envAnim.windDirX,
        b.y + Math.abs(sway) * 0.18,
        b.z + sway * envAnim.windDirZ
      );
      scratchDummy.rotation.set(0, 0, 0);
      scratchDummy.scale.setScalar(b.scale);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    recordEnvMetric("garlands", bulbs.length, 0, 0);
  });

  const bulbMat = getToonMaterial("#ffffff", { rim: false });

  return (
    <instancedMesh ref={instRef} args={[undefined, bulbMat, bulbs.length]} frustumCulled={!debugCulling}>
      <dodecahedronGeometry args={[0.13, 0]} />
    </instancedMesh>
  );
}

/** Instanced festival fairy light string with gentle rhythmic color pulse (zero extra lights) */
export function FairyLightString({
  start,
  end,
  sag = 0.7,
  count = 12,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
}) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  const { midPoint, spanRadius, bulbs } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);

    const warmCol = new THREE.Color(STREET_PALETTE.mustard);
    const pinkCol = new THREE.Color(STREET_PALETTE.raniPink);

    const list = Array.from({ length: count }, (_, i) => {
      const p = curve.getPoint((i + 0.5) / count);
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        phase: i * 0.55,
        baseColor: i % 3 === 0 ? pinkCol : warmCol,
      };
    });
    return { midPoint: mid, spanRadius: Math.max(a.distanceTo(b) * 0.65, 5), bulbs: list };
  }, [start, end, sag, count]);

  const mat = useMemo(
    () =>
      getCachedStandardMaterial("env:fairyBulbInstMat", () =>
        new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })
      ),
    []
  );

  useLayoutEffect(() => {
    const inst = instRef.current;
    if (!inst) return;
    bulbs.forEach((b, i) => {
      scratchDummy.position.set(b.x, b.y, b.z);
      scratchDummy.rotation.set(0, 0, 0);
      scratchDummy.scale.setScalar(1);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
      scratchColor.copy(b.baseColor).multiplyScalar(1.15);
      inst.setColorAt(i, scratchColor);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.boundingSphere = new THREE.Sphere(midPoint.clone(), spanRadius);
  }, [bulbs, midPoint, spanRadius]);

  useFrame(() => {
    const inst = instRef.current;
    if (!inst) return;
    const dSq = camDistSqTo(midPoint.x, midPoint.y, midPoint.z);
    const falloff = spatialFalloff(dSq, 28, 62);
    if (falloff <= 0 || envAnim.tierBlend <= 0.005) return;

    const t = envAnim.time;
    bulbs.forEach((b, i) => {
      // Smooth non-chaotic wave sequence along string
      const pulse = 0.85 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.6 - b.phase));
      scratchColor.copy(b.baseColor).multiplyScalar(pulse);
      inst.setColorAt(i, scratchColor);
    });
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    recordEnvMetric("fairy-lights", bulbs.length, 0, 0);
  });

  return (
    <instancedMesh ref={instRef} args={[undefined, mat, bulbs.length]} frustumCulled={!debugCulling}>
      <sphereGeometry args={[0.08, 7, 6]} />
    </instancedMesh>
  );
}

/** Hanging doorway Toran: static wooden rod + instanced gently swaying mango-leaf/marigold drops */
export function ToranBanner({
  position = [0, 0, 0],
  rotationY = 0,
  width = 3.2,
}: {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const dropsRef = useRef<THREE.InstancedMesh>(null);
  const drops = 9;
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const dropData = useMemo(() => {
    const leaf = new THREE.Color(STREET_PALETTE.leafGreen);
    const marigold = new THREE.Color(STREET_PALETTE.marigold);
    return Array.from({ length: drops }, (_, i) => ({
      x: (i / (drops - 1) - 0.5) * (width - 0.35),
      color: i % 2 === 0 ? leaf : marigold,
      phase: i * 0.45 + width * 0.3,
    }));
  }, [width]);

  useLayoutEffect(() => {
    const inst = dropsRef.current;
    if (!inst) return;
    dropData.forEach((d, i) => {
      scratchDummy.position.set(d.x, -0.05, 0);
      scratchDummy.rotation.set(0, 0, 0);
      scratchDummy.scale.setScalar(1);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
      inst.setColorAt(i, d.color);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, [dropData]);

  useFrame(() => {
    const grp = groupRef.current;
    const inst = dropsRef.current;
    if (!grp || !inst) return;
    grp.getWorldPosition(worldPos);
    const dSq = camDistSqTo(worldPos.x, worldPos.y, worldPos.z);
    const falloff = spatialFalloff(dSq, 24, 52);
    if (falloff <= 0 || envAnim.tierBlend <= 0.005) return;

    const t = envAnim.time;
    const amp = 0.09 * envAnim.windStrength * falloff;
    dropData.forEach((d, i) => {
      scratchDummy.position.set(d.x, -0.05, 0);
      scratchDummy.rotation.set(amp * Math.sin(t * 2.2 + d.phase), 0, amp * 0.45 * Math.cos(t * 1.7 + d.phase));
      scratchDummy.scale.setScalar(1);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    recordEnvMetric("torans", drops, 0, 0);
  });

  const redMat = getToonMaterial(STREET_PALETTE.vermilion, { rim: false });
  const leafMat = getToonMaterial("#ffffff", { rim: false });
  const dropGeo = useMemo(() => getTopAnchoredToranGeo(), []);

  return (
    <group ref={groupRef} position={position} rotation-y={rotationY}>
      {/* Rigid wooden rod stays fixed */}
      <mesh material={redMat}>
        <boxGeometry args={[width, 0.14, 0.08]} />
      </mesh>
      <instancedMesh ref={dropsRef} args={[dropGeo, leafMat, drops]} />
    </group>
  );
}

let cachedSteamMat: THREE.MeshBasicMaterial | null = null;
function getSoftSteamMaterial(): THREE.MeshBasicMaterial {
  if (!cachedSteamMat) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0.0, "rgba(255, 250, 240, 0.48)");
    g.addColorStop(0.45, "rgba(255, 248, 232, 0.22)");
    g.addColorStop(1.0, "rgba(255, 248, 232, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedSteamMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }
  return cachedSteamMat;
}

const MAX_STEAM_PUFFS = 12;

/** Distance-activated pooled soft steam particles rising & dispersing with ambient wind */
export function SteamPlume({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const instRef = useRef<THREE.InstancedMesh>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const seeds = useMemo(() => {
    const rand = seededRandom(Math.round((position[0] + position[2]) * 100) + 17);
    return Array.from({ length: MAX_STEAM_PUFFS }, (_, i) => ({
      offset: i / MAX_STEAM_PUFFS,
      drift: 0.7 + rand() * 0.6,
      spreadX: (rand() - 0.5) * 0.18,
      spreadZ: (rand() - 0.5) * 0.18,
      spin: (rand() - 0.5) * 1.4,
    }));
  }, [position]);

  const steamMat = useMemo(() => getSoftSteamMaterial(), []);

  useFrame(({ camera }) => {
    const grp = groupRef.current;
    const inst = instRef.current;
    if (!grp || !inst) return;

    grp.getWorldPosition(worldPos);
    const dSq = camDistSqTo(worldPos.x, worldPos.y, worldPos.z);
    const falloff = spatialFalloff(dSq, 16, 42);

    if (falloff <= 0 || envAnim.tierBlend <= 0.005) {
      inst.visible = false;
      return;
    }

    inst.visible = true;
    const activeCount =
      envAnim.tier === "low" ? 4 : envAnim.tier === "medium" ? 8 : MAX_STEAM_PUFFS;
    inst.count = activeCount;

    const t = envAnim.time * 0.48;
    const windShift = 0.24 * envAnim.windStrength;
    for (let i = 0; i < activeCount; i++) {
      const s = seeds[i];
      const phase = (t * s.drift + s.offset) % 1;
      const envelope = Math.sin(phase * Math.PI);
      const scale = (0.28 + envelope * 0.56) * falloff;
      scratchDummy.position.set(
        s.spreadX + Math.sin(phase * 6.28 + i) * 0.08 + phase * windShift * envAnim.windDirX,
        phase * 1.35,
        s.spreadZ + Math.cos(phase * 4.5 + i) * 0.06 + phase * windShift * envAnim.windDirZ
      );
      // Orient softly toward camera Y yaw for clean volumetric puff readout
      scratchDummy.quaternion.copy(camera.quaternion);
      scratchDummy.rotateZ(s.spin * t);
      scratchDummy.scale.setScalar(scale);
      scratchDummy.updateMatrix();
      inst.setMatrixAt(i, scratchDummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    recordEnvMetric("chai-steam", 0, activeCount, 1);
  });

  return (
    <group ref={groupRef} position={position}>
      <instancedMesh ref={instRef} args={[undefined, steamMat, MAX_STEAM_PUFFS]} frustumCulled={false}>
        <planeGeometry args={[0.42, 0.42]} />
      </instancedMesh>
    </group>
  );
}

/** Subtle floating golden afternoon dust motes along the street (disabled on low tier) */
export function AfternoonDustMotes() {
  const pointsRef = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const g = getCachedStreetGeometry("env:dustMotesGeo", () => {
      const rand = seededRandom(303);
      const count = 360;
      const pos = new Float32Array(count * 3);
      const seeds = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        pos.set([(rand() - 0.5) * 44, 0.8 + rand() * 8, 12 - rand() * 310], i * 3);
        seeds[i] = rand();
      }

      const buf = new THREE.BufferGeometry();
      buf.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      buf.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
      return buf;
    });

    const m = getCachedStandardMaterial("env:dustMotesMat", () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uAlphaScale: { value: 1 } },
        vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        varying float vA;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.4 + aSeed * 20.0) * 0.6;
          p.y += cos(uTime * 0.5 + aSeed * 15.0) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(24.0 / max(-mv.z, 1.0), 1.5, 4.2);
          vA = 0.24 + 0.18 * sin(uTime * 1.2 + aSeed * 30.0);
        }
      `,
        fragmentShader: `
        uniform float uAlphaScale;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.1, d);
          gl_FragColor = vec4(1.0, 0.94, 0.78, a * vA * uAlphaScale);
        }
      `,
      })
    ) as THREE.ShaderMaterial;

    return { geo: g, mat: m };
  }, []);

  useFrame(() => {
    const pts = pointsRef.current;
    if (!pts) return;
    const show = envAnim.tier !== "low" && envAnim.enabled;
    pts.visible = show;
    if (!show) return;

    mat.uniforms.uTime.value = envAnim.time;
    mat.uniforms.uAlphaScale.value = envAnim.tier === "high" ? 1.0 : 0.65;
    recordEnvMetric("dust-motes", 0, 360, 1);
  });

  return <points ref={pointsRef} geometry={geo} material={mat} frustumCulled={false} />;
}

/** Standalone Rangoli ground decal */
export function RangoliMedallion({
  position = [0, 0.03, 0],
  size = 4,
  variant = 0,
}: {
  position?: [number, number, number];
  size?: number;
  variant?: number;
}) {
  const mat = useMemo(
    () =>
      getCachedStandardMaterial(`rangoliDecal:${variant % 2}`, () => {
        const tex = getRangoliTexture(variant);
        return new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          polygonOffset: true,
          polygonOffsetFactor: -4,
        });
      }),
    [variant]
  );

  return (
    <mesh position={position} rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
