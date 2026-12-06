"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { getToonMaterial } from "../RelayTrack";
import {
  getAwningTexture,
  getCachedStandardMaterial,
  getHandPaintedSignTexture,
  getShutterTexture,
  getWoodenDoorTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { isDebugCullingEnabled } from "./streetPlacement";
import {
  BakeryCase,
  BookRack,
  DisplayShelf,
  FlowerGarlandStand,
  FruitBasketDisplay,
  GrainSackCluster,
  HangingLantern,
  SachetStripRack,
  StreetFoodCounter,
  TeaGlassCluster,
  TextileRack,
  WoodenCrate,
} from "./StreetProps";
import { SteamPlume } from "./StreetDecorations";
import { getBevelledBoxGeo } from "./streetGeometry";
import { camDistSqTo, envAnim, recordEnvMetric, spatialFalloff } from "./streetEnvironmentAnim";

export type ShopCategory =
  | "chai"
  | "bakery"
  | "flowers"
  | "textiles"
  | "books"
  | "records"
  | "juice"
  | "grocery"
  | "kirana"
  | "streetfood"
  | "tiffin"
  | "shutter";

export function ShopFront({
  width = 4.6,
  title = "DESI TECH",
  subtitle = "OPEN DAILY",
  tamil = "",
  category = "grocery",
  awningA = STREET_PALETTE.vermilion,
  awningB = STREET_PALETTE.cream,
  shutterColor = STREET_PALETTE.teal,
  signBg = STREET_PALETTE.mustard,
}: {
  width?: number;
  title?: string;
  subtitle?: string;
  tamil?: string;
  category?: ShopCategory;
  awningA?: string;
  awningB?: string;
  shutterColor?: string;
  signBg?: string;
}) {
  const awningPivotRef = useRef<THREE.Group>(null);
  const signRef = useRef<THREE.Mesh>(null);
  const interiorRef = useRef<THREE.Group>(null);
  const debugCulling = isDebugCullingEnabled();
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const isAccentSign =
    category === "bakery" || category === "records" || category === "chai" || category === "streetfood";

  const awningMat = useMemo(
    () =>
      getCachedStandardMaterial(`awningMat:${awningA}:${awningB}`, () => {
        const tex = getAwningTexture(awningA, awningB);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff", side: THREE.DoubleSide });
      }),
    [awningA, awningB]
  );

  const shutterMat = useMemo(
    () =>
      getCachedStandardMaterial(`shutterMat:${shutterColor}`, () => {
        const tex = getShutterTexture(shutterColor, STREET_PALETTE.mustard);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    [shutterColor]
  );

  const doorMat = useMemo(
    () =>
      getCachedStandardMaterial("shop:woodenDoor", () => {
        const tex = getWoodenDoorTexture(STREET_PALETTE.woodTeak);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const signMat = useMemo(
    () =>
      getCachedStandardMaterial(
        `signMat:${title}:${subtitle}:${tamil}:${signBg}:${awningA}`,
        () => {
          const tex = getHandPaintedSignTexture({
            title,
            subtitle,
            tamil,
            bg: signBg,
            border: awningA,
          });
          return new THREE.MeshBasicMaterial({ map: tex });
        }
      ),
    [title, subtitle, tamil, signBg, awningA]
  );

  useFrame(() => {
    const pivot = awningPivotRef.current;
    if (!pivot) return;
    pivot.getWorldPosition(worldPos);
    const distSq = camDistSqTo(worldPos.x, worldPos.y, worldPos.z);

    if (interiorRef.current) {
      const detailCutoff = envAnim.tier === "low" ? 36 * 36 : 54 * 54;
      interiorRef.current.visible = debugCulling ? true : distSq < detailCutoff;
    }

    if (envAnim.tier === "low" || envAnim.tierBlend <= 0.005) return;
    const falloff = spatialFalloff(distSq, 22, 46);
    if (falloff <= 0) return;

    const t = envAnim.time;
    const flutter = 0.015 * envAnim.windStrength * falloff * (Math.sin(t * 2.1 + width + worldPos.z) + 0.3 * Math.cos(t * 4.3));
    pivot.rotation.x = 0.4 + flutter;
    recordEnvMetric("awnings", 1, 0, 0);

    // Gentle warm pulse on selected signature bazaar signs (never harsh random flicker)
    if (isAccentSign && signRef.current) {
      const m = signRef.current.material as THREE.MeshBasicMaterial;
      const glow = 0.94 + 0.08 * Math.sin(t * 1.4 + worldPos.z);
      m.color.setScalar(glow);
      recordEnvMetric("shop-signs", 1, 0, 0);
    }
  });

  const darkMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const stepMat = getToonMaterial(STREET_PALETTE.curbStone, { rim: false });
  const warmInteriorMat = getToonMaterial("#3B2923", { emissive: STREET_PALETTE.mustard, glow: 0.18, rim: false });
  const bayW = width * 0.78;

  return (
    <group>
      {/* Stone entrance step connecting storefront cleanly to raised pavement */}
      <mesh
        position={[0, 0.08, 0.42]}
        geometry={getBevelledBoxGeo(bayW + 0.3, 0.16, 0.72, 0.025)}
        material={stepMat}
      />

      {category === "shutter" ? (
        <mesh position={[0, 1.25, 0.06]} material={shutterMat}>
          <boxGeometry args={[bayW, 2.35, 0.1]} />
        </mesh>
      ) : (
        <group position={[0, 0.16, 0.04]}>
          {/* Recessed warm interior & side door (always visible near/mid) */}
          <mesh position={[0, 1.12, -0.22]} material={warmInteriorMat}>
            <boxGeometry args={[bayW, 2.24, 0.2]} />
          </mesh>
          <mesh position={[-bayW * 0.34, 1.05, -0.06]} material={doorMat}>
            <boxGeometry args={[0.92, 2.05, 0.08]} />
          </mesh>

          {/* Storefront counters & small props culled smoothly at mid-far distance */}
          <group ref={interiorRef}>
            {category === "bakery" && <BakeryCase position={[0.32, 0, 0.36]} />}
            {category === "flowers" && (
              <>
                <FlowerGarlandStand position={[0.28, 0, 0.38]} />
                <WoodenCrate position={[-0.75, 0, 0.48]} scale={0.75} color={STREET_PALETTE.mustard} />
              </>
            )}
            {category === "textiles" && <TextileRack position={[0.25, 0, 0.32]} />}
            {category === "books" && <BookRack position={[0.3, 0, 0.25]} />}
            {category === "records" && (
              <DisplayShelf position={[0.25, 0, 0.25]} frameColor={STREET_PALETTE.indigoWall} />
            )}
            {category === "juice" && (
              <>
                <FruitBasketDisplay position={[0.32, 0, 0.45]} />
                <WoodenCrate position={[-0.78, 0, 0.45]} scale={0.8} color={STREET_PALETTE.teal} />
              </>
            )}
            {(category === "grocery" || category === "kirana") && (
              <>
                <GrainSackCluster position={[0.36, 0, 0.45]} />
                <DisplayShelf position={[-0.45, 0, 0.14]} frameColor={STREET_PALETTE.terracotta} />
                <SachetStripRack position={[0.25, 0, 0.56]} />
              </>
            )}
            {category === "streetfood" && (
              <>
                <StreetFoodCounter position={[0.28, 0, 0.46]} accent={awningA} />
                <SteamPlume position={[-0.12, 1.05, 0.46]} />
              </>
            )}
            {(category === "chai" || category === "tiffin") && (
              <group position={[0.32, 0, 0.42]}>
                <mesh
                  position-y={0.44}
                  geometry={getBevelledBoxGeo(1.65, 0.88, 0.62, 0.03)}
                  material={getToonMaterial(shutterColor, { rim: false })}
                />
                <TeaGlassCluster position={[0.3, 0.9, 0]} />
                <mesh position={[-0.35, 1.04, 0]} material={getToonMaterial(STREET_PALETTE.mustard, { rim: false })}>
                  <cylinderGeometry args={[0.16, 0.2, 0.3, 10]} />
                </mesh>
                <SteamPlume position={[-0.35, 1.24, 0]} />
              </group>
            )}

            <HangingLantern
              position={[bayW * 0.38, 2.0, 0.62]}
              color={awningA}
              scale={0.72}
            />
          </group>
        </group>
      )}

      {/* Sloped striped cloth awning hinged at wall (z=0.06) so back edge never intersects wall */}
      <group ref={awningPivotRef} position={[0, 2.78, 0.06]} rotation-x={0.4}>
        <mesh position={[0, 0, 0.66]} material={awningMat}>
          <boxGeometry args={[bayW + 0.34, 0.08, 1.32]} />
        </mesh>
      </group>
      {[-bayW * 0.44, bayW * 0.44].map((x) => (
        <mesh key={x} position={[x, 2.38, 0.65]} rotation-x={0.4} material={darkMat}>
          <cylinderGeometry args={[0.022, 0.022, 1.18, 6]} />
        </mesh>
      ))}

      {/* Hand-painted shop signboard */}
      <mesh ref={signRef} position={[0, 3.12, 0.16]} material={signMat}>
        <boxGeometry args={[bayW + 0.24, 0.84, 0.12]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
    </group>
  );
}
