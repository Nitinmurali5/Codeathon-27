"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { getToonMaterial } from "../RelayTrack";
import {
  getCachedStandardMaterial,
  getFloralMotifTexture,
  getHandPaintedSignTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { MarigoldGarland, ToranBanner } from "./StreetDecorations";
import { ContactShadow, ForwardDebugArrow, HangingLantern } from "./StreetProps";
import { getBevelledBoxGeo, getCuspedArchGeo } from "./streetGeometry";
import { camDistSqTo, envAnim, recordEnvMetric, spatialFalloff } from "./streetEnvironmentAnim";

export function FestivalArch({
  position = [0, 0, 0],
  rotationY = 0,
  span = 6.2,
  height = 5.6,
  title = "WELCOME TO CODEATHON 2.7",
  subtitle = "DESI BUILD RELAY",
  primaryColor = STREET_PALETTE.vermilion,
  secondaryColor = STREET_PALETTE.mustard,
  accentColor = STREET_PALETTE.teal,
}: {
  position?: [number, number, number];
  rotationY?: number;
  span?: number;
  height?: number;
  title?: string;
  subtitle?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
}) {
  const half = span / 2;

  const signMat = useMemo(
    () =>
      getCachedStandardMaterial(
        `archSign:${title}:${subtitle}:${primaryColor}:${secondaryColor}:${accentColor}`,
        () => {
          const tex = getHandPaintedSignTexture({
            title,
            subtitle,
            bg: secondaryColor,
            fg: STREET_PALETTE.charcoal,
            border: primaryColor,
            accent: accentColor,
          });
          return new THREE.MeshBasicMaterial({ map: tex });
        }
      ),
    [title, subtitle, primaryColor, secondaryColor, accentColor]
  );

  const floralMat = useMemo(
    () =>
      getCachedStandardMaterial(`archFloral:${accentColor}`, () => {
        const tex = getFloralMotifTexture(accentColor, STREET_PALETTE.hotPink);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    [accentColor]
  );

  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bulbCol = useMemo(() => new THREE.Color(), []);
  const warmCol = useMemo(() => new THREE.Color(STREET_PALETTE.mustard), []);
  const pinkCol = useMemo(() => new THREE.Color(STREET_PALETTE.raniPink), []);

  const primMat = getToonMaterial(primaryColor, { rim: false });
  const secMat = getToonMaterial(secondaryColor, { rim: false });
  const creamMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });
  const bulbInstMat = useMemo(
    () =>
      getCachedStandardMaterial(
        "arch:bulbInstMat",
        () => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })
      ),
    []
  );

  useLayoutEffect(() => {
    const bulbs = bulbsRef.current;
    if (!bulbs) return;
    for (let i = 0; i < 9; i++) {
      const bx = (i / 8 - 0.5) * span;
      dummy.position.set(bx, height + 0.32, 0.48);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
      bulbCol.copy(i % 2 === 0 ? warmCol : pinkCol).multiplyScalar(1.2);
      bulbs.setColorAt(i, bulbCol);
    }
    bulbs.instanceMatrix.needsUpdate = true;
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
  }, [dummy, span, height, bulbCol, warmCol, pinkCol]);

  useFrame(() => {
    const bulbs = bulbsRef.current;
    if (!bulbs || envAnim.tierBlend <= 0.005) return;
    const falloff = spatialFalloff(camDistSqTo(position[0], position[1] + height, position[2]), 26, 62);
    if (falloff <= 0) return;
    const t = envAnim.time;
    for (let i = 0; i < 9; i++) {
      const pulse = 0.8 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 - i * 0.65));
      bulbCol.copy(i % 2 === 0 ? warmCol : pinkCol).multiplyScalar(pulse);
      bulbs.setColorAt(i, bulbCol);
    }
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
    recordEnvMetric("arch-lights", 9, 0, 0);
  });

  return (
    <group position={position} rotation-y={rotationY}>
      <ForwardDebugArrow position={[0, 3.2, 0.8]} />
      {/* Twin ornate gateway pillars */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * half, 0, 0]}>
          <ContactShadow position={[0, 0.02, 0]} scale={[2.2, 2.2]} />
          {/* Stepped bevelled base */}
          <mesh
            position-y={0.35}
            geometry={getBevelledBoxGeo(1.12, 0.7, 1.12, 0.05)}
            material={primMat}
            castShadow
          >
            <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
          </mesh>
          {/* Floral painted lower column */}
          <mesh
            position-y={height * 0.44}
            geometry={getBevelledBoxGeo(0.78, height * 0.76, 0.78, 0.04)}
            material={floralMat}
            castShadow
          >
            <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
          </mesh>
          {/* Capital */}
          <mesh
            position-y={height * 0.88}
            geometry={getBevelledBoxGeo(1.06, 0.36, 1.06, 0.04)}
            material={secMat}
          />
          {/* Traditional chhatri / dome finial */}
          <mesh position-y={height + 0.3} material={primMat}>
            <sphereGeometry args={[0.48, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
            <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
          </mesh>
          <mesh position-y={height + 0.88} material={secMat}>
            <coneGeometry args={[0.14, 0.45, 8]} />
          </mesh>
          {/* Warm pillar lantern */}
          <HangingLantern
            position={[-side * 0.62, height * 0.62, 0.45]}
            color={side > 0 ? STREET_PALETTE.hotPink : STREET_PALETTE.teal}
            scale={0.95}
          />
        </group>
      ))}

      {/* Cusped scalloped Indian arch framing beneath lintel */}
      <mesh
        position={[0, height - 2.35, 0]}
        geometry={getCuspedArchGeo(span - 0.8, 2.1, 0.52)}
        material={secMat}
      />

      {/* Overhead decorative bevelled lintel & stepped crown */}
      <mesh
        position={[0, height - 0.15, 0]}
        geometry={getBevelledBoxGeo(span + 1.1, 0.75, 0.85, 0.06)}
        material={primMat}
        castShadow
      >
        <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
      </mesh>
      <mesh
        position={[0, height + 0.45, 0]}
        geometry={getBevelledBoxGeo(span * 0.68, 0.45, 0.65, 0.04)}
        material={creamMat}
      />

      {/* Hand-painted central welcome/finale banner on both front & back faces */}
      <mesh position={[0, height - 0.1, 0]} material={signMat}>
        <boxGeometry args={[span * 0.76, 1.35, 0.96]} />
        <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Instanced glowing festival bulbs across top lintel */}
      <instancedMesh ref={bulbsRef} args={[undefined, bulbInstMat, 9]} />

      {/* Marigold garland & Toran beneath the arch */}
      <ToranBanner position={[0, height - 0.65, 0.25]} width={span - 1.1} />
      <MarigoldGarland
        start={[-half + 0.4, height - 0.55, -0.25]}
        end={[half - 0.4, height - 0.55, -0.25]}
        sag={0.65}
        count={15}
      />
    </group>
  );
}
