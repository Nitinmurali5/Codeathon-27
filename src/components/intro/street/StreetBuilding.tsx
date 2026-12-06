"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { getToonMaterial } from "../RelayTrack";
import {
  getBrickTexture,
  getCachedStandardMaterial,
  getJaaliPatternTexture,
  getPlasterTexture,
  getWindowGlassTexture,
  getWoodenDoorTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { isDebugCullingEnabled } from "./streetPlacement";
import { camDistSqTo } from "./streetEnvironmentAnim";
import { ShopFront, type ShopCategory } from "./ShopFront";
import { BougainvilleaCluster, ContactShadow, ForwardDebugArrow, PlanterPot } from "./StreetProps";
import { getStreetBuildingMergedGeos } from "./streetGeometry";

export type BuildingStyle = "traditional" | "market" | "heritage" | "commercial";

export interface StreetBuildingProps {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  floors?: 1 | 2 | 3;
  styleVariant?: BuildingStyle;
  wallColor?: string;
  trimColor?: string;
  shutterColor?: string;
  accentColor?: string;
  useBrick?: boolean;
  hasBalcony?: boolean;
  hasWaterTank?: boolean;
  hasSlopedRoof?: boolean;
  hasVerticalPipe?: boolean;
  hasBougainvillea?: boolean;
  hasExternalStairs?: boolean;
  hasPorchColonnade?: boolean;
  hasShop?: boolean;
  shopCategory?: ShopCategory;
  shopTitle?: string;
  shopSubtitle?: string;
  shopTamil?: string;
}

export function StreetBuilding({
  position = [0, 0, 0],
  rotationY = 0,
  width = 5.4,
  depth = 4.8,
  floors = 2,
  styleVariant = "traditional",
  wallColor = STREET_PALETTE.terracotta,
  trimColor = STREET_PALETTE.cream,
  shutterColor = STREET_PALETTE.teal,
  accentColor = STREET_PALETTE.mustard,
  useBrick = false,
  hasBalcony = true,
  hasWaterTank = false,
  hasSlopedRoof = false,
  hasVerticalPipe = false,
  hasBougainvillea = false,
  hasExternalStairs = false,
  hasPorchColonnade = false,
  hasShop = true,
  shopCategory = "grocery",
  shopTitle = "BHARAT GENERAL",
  shopSubtitle = "EST. 1998",
  shopTamil = "",
}: StreetBuildingProps) {
  const rootRef = useRef<THREE.Group>(null);
  const debugCulling = isDebugCullingEnabled();
  const floorH = 3.25;
  const bodyH = floors * floorH + 0.5;

  useFrame(() => {
    const grp = rootRef.current;
    if (!grp) return;
    if (debugCulling) {
      grp.visible = true;
      return;
    }
    const distSq = camDistSqTo(position[0], position[1], position[2]);
    grp.visible = distSq < 155 * 155;
  });

  const merged = useMemo(
    () =>
      getStreetBuildingMergedGeos({
        width,
        depth,
        floors,
        styleVariant,
        hasBalcony,
        hasWaterTank,
        hasSlopedRoof,
        hasVerticalPipe,
        hasExternalStairs,
        hasPorchColonnade,
        hasShop,
      }),
    [
      width,
      depth,
      floors,
      styleVariant,
      hasBalcony,
      hasWaterTank,
      hasSlopedRoof,
      hasVerticalPipe,
      hasExternalStairs,
      hasPorchColonnade,
      hasShop,
    ]
  );

  const wallMat = useMemo(
    () =>
      getCachedStandardMaterial(
        `wallMat2:${useBrick}:${wallColor}:${trimColor}:${accentColor}`,
        () => {
          const tex = useBrick
            ? getBrickTexture(wallColor, trimColor)
            : getPlasterTexture(wallColor, accentColor);
          return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
        }
      ),
    [useBrick, wallColor, trimColor, accentColor]
  );

  const glassMat = useMemo(
    () =>
      getCachedStandardMaterial("bldg:winGlass", () => {
        const tex = getWindowGlassTexture();
        return new THREE.MeshToonMaterial({
          map: tex,
          color: "#ffffff",
          emissive: new THREE.Color("#FFD99B"),
          emissiveIntensity: 0.14,
        });
      }),
    []
  );

  const doorMat = useMemo(
    () =>
      getCachedStandardMaterial("bldg:woodenDoor", () => {
        const tex = getWoodenDoorTexture(STREET_PALETTE.woodTeak);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const jaaliMat = useMemo(
    () =>
      getCachedStandardMaterial(`bldg:jaali:${trimColor}`, () => {
        const tex = getJaaliPatternTexture(trimColor, STREET_PALETTE.charcoal);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    [trimColor]
  );

  const trimMat = getToonMaterial(trimColor, { rim: false });
  const shutterMat = getToonMaterial(shutterColor, { rim: false });
  const accentMat = getToonMaterial(accentColor, { rim: false });
  const plinthMat = getToonMaterial("#6A574B", { rim: false });
  const tankMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const darkMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const isHeritage = styleVariant === "heritage";

  return (
    <group ref={rootRef} position={position} rotation-y={rotationY}>
      <ForwardDebugArrow position={[0, 2.2, depth / 2 + 1.4]} />
      {/* Ground ambient contact shadow */}
      <ContactShadow position={[0, 0.02, 0.25]} scale={[width + 1.4, depth + 1.4]} />

      {/* Grounded masonry foundation plinth (+ residential steps if no shop) */}
      <mesh geometry={merged.plinth} material={plinthMat} />

      {/* Main bevelled building volume with hero toon silhouette outline */}
      <mesh
        position={[0, bodyH / 2, 0]}
        geometry={merged.body}
        material={wallMat}
        castShadow
        receiveShadow
      >
        <Outlines thickness={0.028} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Batched architectural trim, cornices, window frames/chhajjas, balconies & stairs */}
      {merged.trim && <mesh geometry={merged.trim} material={trimMat} />}
      {merged.accent && <mesh geometry={merged.accent} material={accentMat} />}
      {merged.dark && <mesh geometry={merged.dark} material={darkMat} />}
      {merged.glass && <mesh geometry={merged.glass} material={glassMat} />}
      {merged.shutter && <mesh geometry={merged.shutter} material={shutterMat} />}

      {/* Sloped Mangalore-tiled roof pyramid */}
      {hasSlopedRoof && (
        <mesh
          position={[0, bodyH + 1.19, 0]}
          rotation-y={Math.PI / 4}
          material={getToonMaterial(STREET_PALETTE.terracotta, { rim: false })}
          castShadow
        >
          <cylinderGeometry args={[0.35, Math.max(width, depth) * 0.78, 1.35, 4]} />
        </mesh>
      )}

      {/* Rooftop water tank body */}
      {hasWaterTank && (
        <mesh
          position={[width * 0.22, bodyH + 1.44, -depth * 0.15]}
          material={tankMat}
        >
          <cylinderGeometry args={[0.46, 0.46, 0.92, 12]} />
        </mesh>
      )}

      {/* Heritage jaali lattice & bougainvillea on first balcony */}
      {floors >= 2 && hasBalcony && (isHeritage || hasBougainvillea) && (
        <group position={[0, floorH + 0.45, depth / 2 + 0.5]}>
          {isHeritage && (
            <mesh position={[0, 0.24, 0.44]} material={jaaliMat}>
              <boxGeometry args={[width * 0.72, 0.44, 0.05]} />
            </mesh>
          )}
          {hasBougainvillea && (
            <BougainvilleaCluster
              position={[width * 0.32, 0.35, 0.48]}
              scale={0.82}
            />
          )}
        </group>
      )}

      {/* Ground floor: Shopfront OR Residential recessed wooden veranda door */}
      {hasShop ? (
        <group position={[0, 0, depth / 2]}>
          <ShopFront
            width={width}
            title={shopTitle}
            subtitle={shopSubtitle}
            tamil={shopTamil}
            category={shopCategory}
            awningA={accentColor}
            awningB={trimColor}
            shutterColor={shutterColor}
          />
        </group>
      ) : (
        <group position={[0, 0, depth / 2]}>
          <mesh position={[0, 1.32, 0.06]} material={doorMat}>
            <boxGeometry args={[1.38, 2.24, 0.12]} />
          </mesh>
          <PlanterPot position={[-1.4, 0, 0.52]} scale={0.85} flowerColor={STREET_PALETTE.marigold} />
          <PlanterPot position={[1.4, 0, 0.52]} scale={0.85} flowerColor={STREET_PALETTE.raniPink} />
          {hasBougainvillea && (
            <BougainvilleaCluster position={[-width * 0.34, 2.4, 0.26]} scale={0.9} />
          )}
        </group>
      )}
    </group>
  );
}
