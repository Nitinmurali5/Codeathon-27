"use client";

import { useMemo } from "react";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { getGlowMaterial, getToonMaterial } from "../RelayTrack";
import {
  getAwningTexture,
  getCachedStandardMaterial,
  getHandPaintedSignTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import {
  ContactShadow,
  ForwardDebugArrow,
  HangingLantern,
  PlanterPot,
  StreetBench,
  TeaGlassCluster,
  WoodenCrate,
} from "./StreetProps";
import { SteamPlume, ToranBanner } from "./StreetDecorations";
import { getBevelledBoxGeo } from "./streetGeometry";

export function ChaiStall({
  position = [0, 0, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const awningMat = useMemo(
    () =>
      getCachedStandardMaterial("chai:awning2", () => {
        const tex = getAwningTexture(STREET_PALETTE.vermilion, STREET_PALETTE.mustard);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff", side: THREE.DoubleSide });
      }),
    []
  );

  const signMat = useMemo(
    () =>
      getCachedStandardMaterial("chai:sign2", () => {
        const tex = getHandPaintedSignTexture({
          title: "RAJINIMURUGAN TEA STALL",
          tamil: "ரஜினிமுருகன் டீ ஸ்டால்",
          subtitle: "IDEAS BREWING HERE",
          bg: STREET_PALETTE.mustard,
          fg: STREET_PALETTE.charcoal,
          border: STREET_PALETTE.vermilion,
          accent: STREET_PALETTE.teal,
        });
        return new THREE.MeshBasicMaterial({ map: tex });
      }),
    []
  );

  const tealMat = getToonMaterial(STREET_PALETTE.teal, { rim: false });
  const woodMat = getToonMaterial(STREET_PALETTE.woodTeak, { rim: false });
  const creamMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });
  const brassMat = getToonMaterial(STREET_PALETTE.mustard, { rim: false });
  const darkMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const bulbMat = getGlowMaterial(STREET_PALETTE.mustard, 1.35);

  return (
    <group position={position} rotation-y={rotationY}>
      <ForwardDebugArrow position={[0, 2.2, 2.1]} />
      <ContactShadow position={[0, 0.02, 0.35]} scale={[6.8, 5.2]} />
      {/* Raised bevelled wooden stall deck */}
      <mesh
        position={[0, 0.08, 0]}
        geometry={getBevelledBoxGeo(5.6, 0.16, 3.8, 0.03)}
        material={woodMat}
      >
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Painted teal back wall */}
      <mesh
        position={[0, 1.55, -1.55]}
        geometry={getBevelledBoxGeo(5.2, 2.8, 0.22, 0.03)}
        material={tealMat}
        castShadow
      >
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Corner timber posts */}
      {[
        [-2.5, -1.5],
        [2.5, -1.5],
        [-2.5, 1.5],
        [2.5, 1.5],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.55, z]} material={darkMat}>
          <cylinderGeometry args={[0.08, 0.1, 2.9, 8]} />
        </mesh>
      ))}

      {/* Front bevelled chai counter */}
      <mesh
        position={[0, 0.62, 0.9]}
        geometry={getBevelledBoxGeo(4.5, 1.05, 0.74, 0.04)}
        material={woodMat}
        castShadow
      >
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
      <mesh
        position={[0, 1.18, 0.9]}
        geometry={getBevelledBoxGeo(4.7, 0.11, 0.9, 0.025)}
        material={creamMat}
      />

      {/* Steaming brass chai samovar / kettle & cutting-chai glasses */}
      <group position={[-1.15, 1.24, 0.9]}>
        <mesh position-y={0.24} material={brassMat}>
          <cylinderGeometry args={[0.24, 0.3, 0.48, 12]} />
          <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position-y={0.54} material={darkMat}>
          <sphereGeometry args={[0.16, 10, 8]} />
        </mesh>
        <SteamPlume position={[0, 0.65, 0]} />
      </group>
      <TeaGlassCluster position={[0.15, 1.24, 0.9]} />
      <TeaGlassCluster position={[1.3, 1.24, 0.9]} />

      {/* Sloped striped shade canopy */}
      <mesh position={[0, 3.08, 0.22]} rotation-x={0.22} material={awningMat}>
        <boxGeometry args={[5.8, 0.14, 4.1]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Hand-painted Tamil + English Signboard */}
      <mesh position={[0, 3.62, 1.55]} material={signMat}>
        <boxGeometry args={[4.6, 1.15, 0.14]} />
        <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
      </mesh>

      <ToranBanner position={[0, 2.75, 1.52]} width={4.8} />
      <HangingLantern position={[-2.2, 2.5, 1.58]} color={STREET_PALETTE.raniPink} scale={0.85} />
      <HangingLantern position={[2.2, 2.5, 1.58]} color={STREET_PALETTE.mustard} scale={0.85} />
      <mesh position={[0, 2.7, 0.9]} material={bulbMat}>
        <sphereGeometry args={[0.13, 8, 8]} />
      </mesh>

      {/* Youth hangout seating */}
      <StreetBench position={[-1.45, 0, 2.65]} rotationY={0} color={STREET_PALETTE.mustard} />
      <StreetBench position={[1.45, 0, 2.65]} rotationY={0} color={STREET_PALETTE.raniPink} />
      <WoodenCrate position={[0, 0, 2.55]} color={STREET_PALETTE.terracotta} />
      <PlanterPot position={[-3.0, 0, 1.85]} flowerColor={STREET_PALETTE.raniPink} />
      <PlanterPot position={[3.0, 0, 1.85]} flowerColor={STREET_PALETTE.marigold} />
    </group>
  );
}
