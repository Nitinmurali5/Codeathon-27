"use client";

import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { storyState } from "@/lib/storyState";
import { getToonMaterial, trackPoint } from "../RelayTrack";
import {
  getAwningTexture,
  getCachedStandardMaterial,
  getHandPaintedSignTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { isDebugCullingEnabled, streetSidePlacement } from "./streetPlacement";
import { ForwardDebugArrow } from "./StreetProps";
import { BuntingString, MarigoldGarland, SteamPlume, ToranBanner } from "./StreetDecorations";
import { camDistSqTo, envAnim, recordEnvMetric, spatialFalloff } from "./streetEnvironmentAnim";

/**
 * Toggle to roll back the Chai Corner chapter to 100% procedural buildings & props.
 * When true, replaced procedural StreetBuildings in the Chai Corner zone are omitted.
 */
export const ENABLE_CHAI_CORNER_HYBRID = true;

const BUILDING_GLB_BASE = "/models/buildings";
const SAMPLER_DEV_BASE = "/api/dev-sampler";

let devSamplerCheckPromise: Promise<boolean> | null = null;
let devSamplerAvailableCache: boolean | null =
  process.env.NODE_ENV === "development" ? null : false;

function useDevSamplerAvailable(): boolean {
  const [available, setAvailable] = useState<boolean>(
    () => devSamplerAvailableCache === true
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    if (devSamplerAvailableCache !== null) {
      setAvailable(devSamplerAvailableCache);
      return;
    }
    let cancelled = false;
    if (!devSamplerCheckPromise) {
      devSamplerCheckPromise = fetch(`${SAMPLER_DEV_BASE}/status`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : { available: false }))
        .then((data: { available?: boolean }) => Boolean(data?.available))
        .catch(() => false);
    }
    devSamplerCheckPromise.then((ok) => {
      devSamplerAvailableCache = ok;
      if (!cancelled) setAvailable(ok);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return available;
}

const COMMERCIAL_MODELS = {
  whiteAmber: `${BUILDING_GLB_BASE}/white_amber_block.glb`,
  redBrickCorner: `${BUILDING_GLB_BASE}/red_brick_corner_block.glb`,
  garage: `${BUILDING_GLB_BASE}/garage_block.glb`,
  zinc: `${BUILDING_GLB_BASE}/zinc_building.glb`,
  multiShopRow: `${BUILDING_GLB_BASE}/multi_shop_row.glb`,
  kiosk: `${BUILDING_GLB_BASE}/kiosk_block.glb`,
  coffeeShack: `${BUILDING_GLB_BASE}/coffee_shack.glb`,
} as const;

let ch2Preloaded = false;
function useDeferredCh2Assets(): boolean {
  const [ready, setReady] = useState(() => storyState.target > 0.05 || ch2Preloaded);

  useEffect(() => {
    if (ready) {
      if (!ch2Preloaded) {
        ch2Preloaded = true;
        Object.values(COMMERCIAL_MODELS).forEach((url) => useGLTF.preload(url));
      }
      return;
    }
    const timer = window.setTimeout(() => {
      ch2Preloaded = true;
      Object.values(COMMERCIAL_MODELS).forEach((url) => useGLTF.preload(url));
      setReady(true);
    }, 750);
    return () => window.clearTimeout(timer);
  }, [ready]);

  useFrame(() => {
    if (!ready && (storyState.target > 0.05 || storyState.p > 0.05)) {
      ch2Preloaded = true;
      Object.values(COMMERCIAL_MODELS).forEach((url) => useGLTF.preload(url));
      setReady(true);
    }
  });

  return ready;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface ExtractedPrimitive {
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
}

function useExtractedPrimitives(url: string) {
  const gltf = useGLTF(url);
  return useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const prims: ExtractedPrimitive[] = [];

    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        prims.push({ geometry: mesh.geometry, material: mesh.material });
      }
    });

    return { prims, size, box };
  }, [gltf]);
}

interface HybridBuildingProps {
  url: string;
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  signTitle: string;
  signTamil?: string;
  signSubtitle?: string;
  signBg?: string;
  signBorder?: string;
  awningA?: string;
  awningB?: string;
  hasWaterTank?: boolean;
  tankOffsetX?: number;
  hasGarland?: boolean;
  castShadow?: boolean;
}

/** Ground-centered (+Z forward) commercial GLB enhanced with Indian signboard, cloth awning, tank & garlands */
function HybridCommercialBuilding({
  url,
  position,
  rotationY,
  scale = 1,
  signTitle,
  signTamil = "",
  signSubtitle = "OPEN DAILY",
  signBg = STREET_PALETTE.mustard,
  signBorder = STREET_PALETTE.vermilion,
  awningA = STREET_PALETTE.vermilion,
  awningB = STREET_PALETTE.cream,
  hasWaterTank = true,
  tankOffsetX = 0.25,
  hasGarland = true,
  castShadow = true,
}: HybridBuildingProps) {
  const { prims, size, box } = useExtractedPrimitives(url);

  const w = size.x * scale;
  const h = size.y * scale;
  const d = size.z * scale;
  const frontZ = box.max.z * scale;
  const topY = box.max.y * scale;

  const signW = Math.min(Math.max(w * 0.56, 2.8), 5.4);
  const signH = Math.min(Math.max(h * 0.19, 0.72), 1.05);
  const signY = Math.min(h * 0.62, 3.35);
  const awningW = Math.min(Math.max(w * 0.62, 2.8), 5.6);
  const awningY = Math.min(h * 0.46, 2.55);

  const signMat = useMemo(
    () =>
      getCachedStandardMaterial(
        `hybSign:${signTitle}:${signTamil}:${signSubtitle}:${signBg}:${signBorder}`,
        () => {
          const tex = getHandPaintedSignTexture({
            title: signTitle,
            subtitle: signSubtitle,
            tamil: signTamil,
            bg: signBg,
            fg: STREET_PALETTE.charcoal,
            border: signBorder,
            accent: signBorder,
          });
          return new THREE.MeshBasicMaterial({ map: tex });
        }
      ),
    [signTitle, signTamil, signSubtitle, signBg, signBorder]
  );

  const awningMat = useMemo(
    () =>
      getCachedStandardMaterial(`awningMat:${awningA}:${awningB}`, () => {
        const tex = getAwningTexture(awningA, awningB);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff", side: THREE.DoubleSide });
      }),
    [awningA, awningB]
  );

  const awningPivotRef = useRef<THREE.Group>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const pivot = awningPivotRef.current;
    if (!pivot || envAnim.tier === "low" || envAnim.tierBlend <= 0.005) return;
    pivot.getWorldPosition(worldPos);
    const falloff = spatialFalloff(camDistSqTo(worldPos.x, worldPos.y, worldPos.z), 20, 44);
    if (falloff <= 0) return;
    const flutter = 0.014 * envAnim.windStrength * falloff * Math.sin(envAnim.time * 2.0 + worldPos.z);
    pivot.rotation.x = 0.38 + flutter;
    recordEnvMetric("awnings", 1, 0, 0);
  });

  const tankMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const trimMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });
  const accentMat = getToonMaterial(signBorder, { rim: false });

  return (
    <group position={position} rotation-y={rotationY}>
      <ForwardDebugArrow position={[0, 2.2, d / 2 + 1.1]} />

      {/* Reused GLB mesh primitives (baked textures untouched; never tinted uniformly) */}
      <group scale={scale}>
        {prims.map((pr, idx) => (
          <mesh
            key={idx}
            geometry={pr.geometry}
            material={pr.material}
            castShadow={castShadow}
            receiveShadow
          />
        ))}
      </group>

      {/* Hand-painted Tamil + English Shop Signboard on front +Z facade */}
      <mesh position={[0, signY, frontZ + 0.12]} material={signMat}>
        <boxGeometry args={[signW, signH, 0.1]} />
      </mesh>

      {/* Striped Desi Cloth Awning hinged cleanly at facade front */}
      <group ref={awningPivotRef} position={[0, awningY + 0.22, frontZ]} rotation-x={0.38}>
        <mesh position={[0, 0, 0.58]} material={awningMat}>
          <boxGeometry args={[awningW, 0.07, 1.2]} />
        </mesh>
      </group>

      {/* Rooftop Syntex-style Plastic Water Tank */}
      {hasWaterTank && (
        <group position={[w * tankOffsetX, topY, -d * 0.14]}>
          <mesh position-y={0.14} material={trimMat}>
            <boxGeometry args={[0.78, 0.28, 0.78]} />
          </mesh>
          <mesh position-y={0.68} material={tankMat}>
            <cylinderGeometry args={[0.4, 0.4, 0.8, 10]} />
          </mesh>
          <mesh position-y={1.12} material={accentMat}>
            <cylinderGeometry args={[0.2, 0.4, 0.12, 10]} />
          </mesh>
        </group>
      )}

      {/* Hanging Marigold / Leaf Toran along shopfront */}
      {hasGarland && (
        <ToranBanner position={[0, awningY - 0.16, frontZ + 1.02]} width={awningW * 0.88} />
      )}
    </group>
  );
}

/** Replaces procedural block [0.128, 0.162] along the Chai Corner approach cleanly */
function ChaiApproachHybridContent() {
  const leftZinc = useMemo(() => streetSidePlacement(0.134, -1, 11.4, 0.16), []);
  const rightKiosk = useMemo(() => streetSidePlacement(0.131, 1, 9.9, 0.16), []);
  const leftCoffee = useMemo(() => streetSidePlacement(0.158, -1, 10.9, 0.16), []);
  const rightGarage = useMemo(() => streetSidePlacement(0.155, 1, 9.8, 0.16), []);

  const span1L = useMemo(() => trackPoint(0.138, -7.2, 5.4), []);
  const span1R = useMemo(() => trackPoint(0.138, 7.2, 5.4), []);
  const span2L = useMemo(() => trackPoint(0.159, -7.2, 5.6), []);
  const span2R = useMemo(() => trackPoint(0.159, 7.2, 5.6), []);

  return (
    <group>
      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.zinc}
        position={leftZinc.pos}
        rotationY={leftZinc.rotY}
        scale={0.92}
        signTitle="DECCAN XEROX & PRINT"
        signTamil="டெக்கான் பிரிண்ட்"
        signSubtitle="24HR HACK PREP"
        signBg={STREET_PALETTE.cream}
        signBorder={STREET_PALETTE.teal}
        awningA={STREET_PALETTE.teal}
        awningB={STREET_PALETTE.cream}
      />

      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.kiosk}
        position={rightKiosk.pos}
        rotationY={rightKiosk.rotY}
        scale={1.15}
        signTitle="MURUGAN KIRANA"
        signTamil="மளிகை கடை"
        signSubtitle="SNACKS & SPICES"
        signBg={STREET_PALETTE.mustard}
        signBorder={STREET_PALETTE.vermilion}
        awningA={STREET_PALETTE.vermilion}
        awningB={STREET_PALETTE.mustard}
        tankOffsetX={-0.18}
      />

      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.coffeeShack}
        position={leftCoffee.pos}
        rotationY={leftCoffee.rotY}
        scale={0.96}
        signTitle="FILTER KAAPI HOUSE"
        signTamil="பில்டர் காபி"
        signSubtitle="BRASS DAVARA SPECIAL"
        signBg={STREET_PALETTE.mustard}
        signBorder={STREET_PALETTE.raniPink}
        awningA={STREET_PALETTE.raniPink}
        awningB={STREET_PALETTE.cream}
      />

      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.garage}
        position={rightGarage.pos}
        rotationY={rightGarage.rotY}
        scale={0.44}
        signTitle="BHARAT STUDIO & TECH"
        signTamil="பாரத் ஸ்டுடியோ"
        signSubtitle="IDEATION LOUNGE"
        signBg={STREET_PALETTE.cream}
        signBorder={STREET_PALETTE.vermilion}
        awningA={STREET_PALETTE.vermilion}
        awningB={STREET_PALETTE.cream}
      />

      <MarigoldGarland
        start={[span1L.x, span1L.y, span1L.z]}
        end={[span1R.x, span1R.y, span1R.z]}
        phase={0.8}
      />
      <BuntingString
        start={[span2L.x, span2L.y, span2L.z]}
        end={[span2R.x, span2R.y, span2R.z]}
        phase={1.6}
      />
    </group>
  );
}

export function ChaiApproachHybridBuildings({ fallback }: { fallback: ReactNode }) {
  const ready = useDeferredCh2Assets();
  const grpRef = useRef<THREE.Group>(null);
  const debugCulling = isDebugCullingEnabled();
  const anchor = useMemo(() => trackPoint(0.145, 0, 0), []);

  useFrame(() => {
    if (!grpRef.current) return;
    grpRef.current.visible = debugCulling
      ? true
      : camDistSqTo(anchor.x, anchor.y, anchor.z) < 155 * 155;
  });

  return (
    <group ref={grpRef}>
      {ready ? (
        <ModelErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <ChaiApproachHybridContent />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        fallback
      )}
    </group>
  );
}

/** Shared palette material for local dev sampler props so all 4 share 1 palette texture draw state */
function useSamplerAsset(url: string) {
  const gltf = useGLTF(url);
  return useMemo(() => {
    let geometry: THREE.BufferGeometry | null = null;
    let sourceTex: THREE.Texture | null = null;
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && !geometry) {
        const mesh = obj as THREE.Mesh;
        geometry = mesh.geometry;
        if (!geometry.boundingBox) geometry.computeBoundingBox();
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        const mat = mesh.material as THREE.MeshStandardMaterial;
        sourceTex = mat?.map ?? null;
      }
    });

    const material = getCachedStandardMaterial("sampler:paletteV1", () => {
      if (sourceTex) {
        sourceTex.minFilter = THREE.NearestFilter;
        sourceTex.magFilter = THREE.NearestFilter;
        sourceTex.generateMipmaps = false;
        sourceTex.needsUpdate = true;
      }
      return new THREE.MeshToonMaterial({
        map: sourceTex,
        color: "#ffffff",
      });
    });

    return { geometry, material };
  }, [gltf]);
}

function InstancedSamplerProp({
  url,
  placements,
}: {
  url: string;
  placements: ReadonlyArray<{ pos: [number, number, number]; rotY: number; scale?: number }>;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { geometry, material } = useSamplerAsset(url);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  useLayoutEffect(() => {
    const inst = ref.current;
    if (!inst || !geometry || placements.length === 0) return;
    const dummy = new THREE.Object3D();
    placements.forEach((p, idx) => {
      dummy.position.set(p.pos[0], p.pos[1], p.pos[2]);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.scale.setScalar(p.scale ?? 1);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingBox();
    inst.computeBoundingSphere();
  }, [geometry, placements]);

  if (!geometry || placements.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, placements.length]}
      frustumCulled={!debugCulling}
      castShadow
      receiveShadow
    />
  );
}

/** Dev-only sampler props (blocked from production assets by IndianStreet_FreeSampler license) */
function DevSamplerChaiProps({
  stallPos,
  stallRotY,
  benchPos,
  benchRotY,
}: {
  stallPos: [number, number, number];
  stallRotY: number;
  benchPos: [number, number, number];
  benchRotY: number;
}) {
  const chaiStall = useSamplerAsset(`${SAMPLER_DEV_BASE}/chai_stall.glb`);

  const stoolPlacements = useMemo(() => {
    const f = streetSidePlacement(0.205, 1, 7.2, 0.16);
    const l = streetSidePlacement(0.209, -1, 6.2, 0.16);
    return [
      { pos: f.pos, rotY: f.rotY + 0.25, scale: 1.05 },
      { pos: benchPos, rotY: benchRotY, scale: 1.05 },
      { pos: l.pos, rotY: l.rotY - 0.3, scale: 1.0 },
    ];
  }, [benchPos, benchRotY]);

  const matkaPlacements = useMemo(() => {
    const m1 = trackPoint(0.205, 7.6, 0.16);
    const m2 = trackPoint(0.214, -7.8, 0.16);
    return [
      { pos: [m1.x, m1.y, m1.z] as [number, number, number], rotY: stallRotY + 0.3, scale: 1.05 },
      { pos: [m2.x, m2.y, m2.z] as [number, number, number], rotY: benchRotY, scale: 1.0 },
    ];
  }, [stallRotY, benchRotY]);

  const lpgPlacements = useMemo(() => {
    const c1 = trackPoint(0.211, 8.9, 0.16);
    const c2 = trackPoint(0.212, 8.4, 0.16);
    return [
      { pos: [c1.x, c1.y, c1.z] as [number, number, number], rotY: stallRotY, scale: 1.15 },
      { pos: [c2.x, c2.y, c2.z] as [number, number, number], rotY: stallRotY + 1.1, scale: 1.1 },
    ];
  }, [stallRotY]);

  useEffect(() => {
    return () => {
      // Geometry/material stay cached via drei/useGLTF and getCachedStandardMaterial
    };
  }, []);

  return (
    <group>
      {chaiStall.geometry && (
        <group position={stallPos} rotation-y={stallRotY}>
          <ForwardDebugArrow position={[0, 2.0, 1.5]} />
          <mesh
            geometry={chaiStall.geometry}
            material={chaiStall.material}
            scale={1.42}
            castShadow
            receiveShadow
          />
          <SteamPlume position={[-0.35, 1.65, 0.2]} />
          <ToranBanner position={[0, 2.75, 0.72]} width={2.4} />
        </group>
      )}
      <InstancedSamplerProp url={`${SAMPLER_DEV_BASE}/plastic_stools.glb`} placements={stoolPlacements} />
      <InstancedSamplerProp url={`${SAMPLER_DEV_BASE}/matka_water_pot.glb`} placements={matkaPlacements} />
      <InstancedSamplerProp url={`${SAMPLER_DEV_BASE}/lpg_cylinder.glb`} placements={lpgPlacements} />
    </group>
  );
}

/** Hybrid Chai Corner plaza buildings + licensed/dev-only roadside props */
function ChaiCornerHybridPlazaContent({
  proceduralStallFallback,
}: {
  proceduralStallFallback: ReactNode;
}) {
  const u = 0.205;
  const bakery = useMemo(() => streetSidePlacement(u - 0.017, 1, 10.1, 0.16), [u]);
  const backHouse = useMemo(() => streetSidePlacement(u + 0.01, 1, 14.3, 0.16), [u]);
  const leftRow = useMemo(() => streetSidePlacement(u + 0.008, -1, 12.6, 0.16), [u]);
  const stall = useMemo(() => streetSidePlacement(u + 0.005, 1, 8.7, 0.16), [u]);
  const bench = useMemo(() => streetSidePlacement(u + 0.006, -1, 5.8, 0.16), [u]);

  const useDevSampler = useDevSamplerAvailable();

  return (
    <group>
      {/* Extracted CC-BY-4.0 commercial buildings adapted to Desi Maximalism */}
      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.whiteAmber}
        position={bakery.pos}
        rotationY={bakery.rotY}
        scale={0.62}
        signTitle="PREETHI BAKES"
        signTamil="பிரீத்தி பேக்ஸ்"
        signSubtitle="BUN MASKA & PUFFS"
        signBg={STREET_PALETTE.cream}
        signBorder={STREET_PALETTE.raniPink}
        awningA={STREET_PALETTE.raniPink}
        awningB={STREET_PALETTE.cream}
      />

      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.redBrickCorner}
        position={backHouse.pos}
        rotationY={backHouse.rotY}
        scale={0.56}
        signTitle="RAJINIMURUGAN TEA STALL"
        signTamil="ரஜினிமுருகன் டீ ஸ்டால்"
        signSubtitle="CHAI · SNACKS · IDEATION"
        signBg={STREET_PALETTE.mustard}
        signBorder={STREET_PALETTE.vermilion}
        awningA={STREET_PALETTE.vermilion}
        awningB={STREET_PALETTE.mustard}
        tankOffsetX={-0.28}
      />

      <HybridCommercialBuilding
        url={COMMERCIAL_MODELS.multiShopRow}
        position={leftRow.pos}
        rotationY={leftRow.rotY}
        scale={0.56}
        signTitle="KALA EMPORIUM & TIFFIN"
        signTamil="கலை அங்காடி"
        signSubtitle="BAZAAR PROMENADE"
        signBg={STREET_PALETTE.cream}
        signBorder={STREET_PALETTE.teal}
        awningA={STREET_PALETTE.teal}
        awningB={STREET_PALETTE.cream}
        tankOffsetX={0.22}
      />

      {/* Use sampler props ONLY in local dev mode due to source-file redistribution license */}
      {useDevSampler ? (
        <ModelErrorBoundary fallback={proceduralStallFallback}>
          <Suspense fallback={null}>
            <DevSamplerChaiProps
              stallPos={stall.pos}
              stallRotY={stall.rotY}
              benchPos={bench.pos}
              benchRotY={bench.rotY}
            />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        proceduralStallFallback
      )}
    </group>
  );
}

export function ChaiCornerHybridPlaza({
  proceduralFallback,
  proceduralStallFallback,
}: {
  proceduralFallback: ReactNode;
  proceduralStallFallback: ReactNode;
}) {
  const ready = useDeferredCh2Assets();
  const grpRef = useRef<THREE.Group>(null);
  const debugCulling = isDebugCullingEnabled();
  const anchor = useMemo(() => trackPoint(0.205, 0, 0), []);

  useFrame(() => {
    if (!grpRef.current) return;
    grpRef.current.visible = debugCulling
      ? true
      : camDistSqTo(anchor.x, anchor.y, anchor.z) < 155 * 155;
  });

  return (
    <group ref={grpRef}>
      {ready ? (
        <ModelErrorBoundary fallback={proceduralFallback}>
          <Suspense fallback={proceduralFallback}>
            <ChaiCornerHybridPlazaContent proceduralStallFallback={proceduralStallFallback} />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        proceduralFallback
      )}
    </group>
  );
}
