"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { getGlowMaterial, getToonMaterial } from "../RelayTrack";
import {
  getCachedStandardMaterial,
  getContactShadowTexture,
  getHandPaintedSignTexture,
  getSachetStripTexture,
  getWallMuralTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { getBevelledBoxGeo } from "./streetGeometry";
import { isDebugArrowsEnabled } from "./streetPlacement";
import { camDistSqTo, envAnim, recordEnvMetric, spatialFalloff } from "./streetEnvironmentAnim";

/** Optional debug arrow pointing along local +Z (front of building/stall) when ?debugArrows=1 */
export function ForwardDebugArrow({
  position = [0, 2.0, 0],
  forceShow = false,
}: {
  position?: [number, number, number];
  forceShow?: boolean;
}) {
  const show = useMemo(() => forceShow || isDebugArrowsEnabled(), [forceShow]);
  if (!show) return null;

  return (
    <group position={position}>
      <mesh position={[0, 0, 0.7]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.07, 0.07, 1.4, 8]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>
      <mesh position={[0, 0, 1.55]} rotation-x={Math.PI / 2}>
        <coneGeometry args={[0.22, 0.45, 8]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>
    </group>
  );
}

/** Soft ground contact shadow decal (works cleanly on low-end GPUs without shadow maps) */
export function ContactShadow({
  position = [0, 0.015, 0],
  scale = [2, 2],
}: {
  position?: [number, number, number];
  scale?: [number, number];
}) {
  const mat = useMemo(
    () =>
      getCachedStandardMaterial("prop:contactShadow", () => {
        const tex = getContactShadowTexture();
        return new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        });
      }),
    []
  );

  return (
    <mesh position={position} rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={scale} />
    </mesh>
  );
}

export function StreetBench({
  position = [0, 0, 0],
  rotationY = 0,
  color = STREET_PALETTE.teal,
}: {
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
}) {
  const woodMat = getToonMaterial(color, { rim: false });
  const frameMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });

  return (
    <group position={position} rotation-y={rotationY}>
      <ContactShadow position={[0, 0.015, 0]} scale={[2.1, 1.0]} />
      <mesh position={[0, 0.42, 0]} geometry={getBevelledBoxGeo(1.55, 0.09, 0.52, 0.025)} material={woodMat} />
      <mesh position={[0, 0.74, -0.22]} rotation-x={-0.14} geometry={getBevelledBoxGeo(1.55, 0.34, 0.08, 0.02)} material={woodMat} />
      {[-0.64, 0.64].map((x) => (
        <mesh key={x} position={[x, 0.21, 0]} material={frameMat}>
          <boxGeometry args={[0.08, 0.42, 0.48]} />
        </mesh>
      ))}
    </group>
  );
}

export function WoodenCrate({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  color = STREET_PALETTE.woodLight,
}: {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  color?: string;
}) {
  const crateMat = getToonMaterial(color, { rim: false });
  const bandMat = getToonMaterial(STREET_PALETTE.woodTeak, { rim: false });

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <mesh position-y={0.28} material={crateMat}>
        <boxGeometry args={[0.58, 0.56, 0.58]} />
      </mesh>
      <mesh position-y={0.28} material={bandMat}>
        <boxGeometry args={[0.61, 0.1, 0.61]} />
      </mesh>
    </group>
  );
}

export function PlanterPot({
  position = [0, 0, 0],
  scale = 1,
  flowerColor = STREET_PALETTE.marigold,
}: {
  position?: [number, number, number];
  scale?: number;
  flowerColor?: string;
}) {
  const potMat = getToonMaterial(STREET_PALETTE.terracotta, { rim: false });
  const leafMat = getToonMaterial(STREET_PALETTE.leafGreen, { rim: false });
  const flowerMat = getToonMaterial(flowerColor, { rim: false });

  return (
    <group position={position} scale={scale}>
      <mesh position-y={0.24} material={potMat}>
        <cylinderGeometry args={[0.26, 0.18, 0.48, 8]} />
      </mesh>
      <mesh position-y={0.58} material={leafMat}>
        <dodecahedronGeometry args={[0.32, 1]} />
      </mesh>
      <mesh position={[0.1, 0.78, 0.08]} material={flowerMat}>
        <dodecahedronGeometry args={[0.14, 0]} />
      </mesh>
      <mesh position={[-0.12, 0.72, -0.06]} material={flowerMat}>
        <dodecahedronGeometry args={[0.12, 0]} />
      </mesh>
    </group>
  );
}

export function TeaGlassCluster({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const glassMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });
  const teaMat = getToonMaterial(STREET_PALETTE.ochreWall, { rim: false });
  const trayMat = getToonMaterial(STREET_PALETTE.terracotta, { rim: false });

  return (
    <group position={position}>
      <mesh position-y={0.03} material={trayMat}>
        <boxGeometry args={[0.56, 0.06, 0.36]} />
      </mesh>
      {[-0.15, 0, 0.15].map((x, idx) => (
        <group key={idx} position={[x, 0.12, idx % 2 ? 0.05 : -0.05]}>
          <mesh material={glassMat}>
            <cylinderGeometry args={[0.048, 0.036, 0.14, 8]} />
          </mesh>
          <mesh position-y={0.02} material={teaMat}>
            <cylinderGeometry args={[0.042, 0.036, 0.09, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function HangingLantern({
  position = [0, 0, 0],
  color = STREET_PALETTE.raniPink,
  scale = 1,
}: {
  position?: [number, number, number];
  color?: string;
  scale?: number;
}) {
  const swingRef = useRef<THREE.Group>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const frameMat = getToonMaterial(color, { rim: false });
  const coreMat = getGlowMaterial(STREET_PALETTE.mustard, 1.35);
  const capMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const phase = position[0] * 0.7 + position[2] * 0.5;

  useFrame(() => {
    const grp = swingRef.current;
    if (!grp || envAnim.tier === "low" || envAnim.tierBlend <= 0.005) return;
    grp.getWorldPosition(worldPos);
    const falloff = spatialFalloff(camDistSqTo(worldPos.x, worldPos.y, worldPos.z), 20, 44);
    if (falloff <= 0) return;

    const t = envAnim.time;
    const amp = 0.055 * envAnim.windStrength * falloff;
    grp.rotation.z = amp * Math.sin(t * 2.0 + phase);
    grp.rotation.x = amp * 0.55 * Math.cos(t * 1.6 + phase);
    recordEnvMetric("lanterns", 1, 0, 0);
  });

  // Top cord anchor stays pinned at position + (0, 0.56, 0) while lantern hangs smoothly below
  return (
    <group position={[position[0], position[1] + 0.56 * scale, position[2]]} scale={scale}>
      <group ref={swingRef}>
        <mesh position-y={-0.28} material={capMat}>
          <cylinderGeometry args={[0.015, 0.015, 0.56, 4]} />
        </mesh>
        <mesh position-y={-0.56} material={frameMat}>
          <cylinderGeometry args={[0.2, 0.16, 0.42, 6]} />
        </mesh>
        <mesh position-y={-0.56} material={coreMat}>
          <octahedronGeometry args={[0.13, 0]} />
        </mesh>
        <mesh position-y={-0.8} material={capMat}>
          <coneGeometry args={[0.14, 0.12, 6]} />
        </mesh>
      </group>
    </group>
  );
}

export function DecorativePillar({
  position = [0, 0, 0],
  height = 4.2,
  color = STREET_PALETTE.cream,
  accent = STREET_PALETTE.vermilion,
}: {
  position?: [number, number, number];
  height?: number;
  color?: string;
  accent?: string;
}) {
  const stoneMat = getToonMaterial(color, { rim: false });
  const accentMat = getToonMaterial(accent, { rim: false });
  const goldMat = getToonMaterial(STREET_PALETTE.mustard, { rim: false });

  return (
    <group position={position}>
      <mesh position-y={0.22} material={accentMat}>
        <boxGeometry args={[0.82, 0.44, 0.82]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
      <mesh position-y={0.55} material={goldMat}>
        <boxGeometry args={[0.64, 0.22, 0.64]} />
      </mesh>
      <mesh position-y={0.66 + (height - 1.1) / 2} material={stoneMat}>
        <cylinderGeometry args={[0.24, 0.28, height - 1.1, 8]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
      <mesh position-y={height - 0.35} material={goldMat}>
        <cylinderGeometry args={[0.38, 0.26, 0.24, 8]} />
      </mesh>
      <mesh position-y={height - 0.12} material={accentMat}>
        <boxGeometry args={[0.76, 0.22, 0.76]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
    </group>
  );
}

export function DisplayShelf({
  position = [0, 0, 0],
  rotationY = 0,
  frameColor = STREET_PALETTE.teal,
}: {
  position?: [number, number, number];
  rotationY?: number;
  frameColor?: string;
}) {
  const woodMat = getToonMaterial(frameColor, { rim: false });
  const itemColors = [STREET_PALETTE.mustard, STREET_PALETTE.vermilion, STREET_PALETTE.raniPink, STREET_PALETTE.cream];

  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, 0.9, -0.18]} material={woodMat}>
        <boxGeometry args={[1.6, 1.8, 0.08]} />
        <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
      </mesh>
      {[0.4, 0.95, 1.5].map((y, row) => (
        <group key={y} position={[0, y, 0]}>
          <mesh material={woodMat}>
            <boxGeometry args={[1.55, 0.07, 0.42]} />
          </mesh>
          {[-0.48, 0, 0.48].map((x, col) => (
            <mesh
              key={col}
              position={[x, 0.16, 0]}
              material={getToonMaterial(itemColors[(row + col) % itemColors.length], { rim: false })}
            >
              {col === 1 ? (
                <cylinderGeometry args={[0.12, 0.09, 0.24, 8]} />
              ) : (
                <boxGeometry args={[0.24, 0.22, 0.22]} />
              )}
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function BougainvilleaCluster({
  position = [0, 0, 0],
  scale = 1,
  color = STREET_PALETTE.raniPink,
}: {
  position?: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const leafMat = getToonMaterial(STREET_PALETTE.leafGreen, { rim: false });
  const bloomMat = getToonMaterial(color, { rim: false });

  return (
    <group position={position} scale={scale}>
      <mesh material={leafMat}>
        <dodecahedronGeometry args={[0.38, 1]} />
      </mesh>
      <mesh position={[0.26, -0.12, 0.12]} material={bloomMat}>
        <dodecahedronGeometry args={[0.26, 0]} />
      </mesh>
      <mesh position={[-0.22, 0.16, 0.1]} material={bloomMat}>
        <dodecahedronGeometry args={[0.24, 0]} />
      </mesh>
      <mesh position={[0.04, -0.32, 0.16]} material={bloomMat}>
        <dodecahedronGeometry args={[0.2, 0]} />
      </mesh>
    </group>
  );
}

export function StreetTree({
  position = [0, 0, 0],
  scale = 1,
  gulmohar = false,
  variant,
}: {
  position?: [number, number, number];
  scale?: number;
  gulmohar?: boolean;
  variant?: "neem" | "gulmohar" | "ashoka";
}) {
  const canopyRef = useRef<THREE.Group>(null);
  const resolved = variant ?? (gulmohar ? "gulmohar" : "neem");
  const trunkMat = getToonMaterial(STREET_PALETTE.woodTeak, { rim: false });
  const deepLeaf = getToonMaterial(STREET_PALETTE.leafGreen, { rim: false });
  const lightLeaf = getToonMaterial(STREET_PALETTE.leafLight, { rim: false });
  const oliveLeaf = getToonMaterial("#4B8746", { rim: false });
  const bloomMat = getToonMaterial(STREET_PALETTE.gulmohar, { rim: false });
  const marigoldMat = getToonMaterial(STREET_PALETTE.marigold, { rim: false });

  const treePhase = position[0] * 0.42 + position[2] * 0.31;

  useFrame(() => {
    const canopy = canopyRef.current;
    if (!canopy || envAnim.tier === "low" || envAnim.tierBlend <= 0.005) return;
    const falloff = spatialFalloff(camDistSqTo(position[0], position[1] + 3.2, position[2]), 28, 58);
    if (falloff <= 0) return;

    const t = envAnim.time;
    const amp = 0.026 * envAnim.windStrength * falloff;
    const wave = Math.sin(t * 1.25 + treePhase) + 0.3 * Math.sin(t * 2.7 + treePhase * 1.5);
    canopy.rotation.z = amp * envAnim.windDirX * wave;
    canopy.rotation.x = amp * envAnim.windDirZ * 0.65 * wave;
    recordEnvMetric("trees", 1, 0, 0);
  });

  if (resolved === "ashoka") {
    return (
      <group position={position} scale={scale}>
        <ContactShadow position={[0, 0.02, 0]} scale={[2.4, 2.4]} />
        <mesh position-y={1.6} material={trunkMat} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 3.2, 7]} />
        </mesh>
        <group ref={canopyRef}>
          {[
            { y: 2.3, r: 0.92, h: 1.6, m: deepLeaf },
            { y: 3.3, r: 0.78, h: 1.5, m: oliveLeaf },
            { y: 4.2, r: 0.62, h: 1.35, m: lightLeaf },
            { y: 5.0, r: 0.44, h: 1.1, m: deepLeaf },
          ].map((tier, idx) => (
            <mesh key={idx} position-y={tier.y} material={tier.m} castShadow>
              <coneGeometry args={[tier.r, tier.h, 7]} />
            </mesh>
          ))}
        </group>
      </group>
    );
  }

  const isGulmohar = resolved === "gulmohar";
  const clusters: { pos: [number, number, number]; s: [number, number, number]; m: THREE.Material }[] = isGulmohar
    ? [
        { pos: [0, 0.25, 0], s: [1.55, 0.85, 1.45], m: lightLeaf },
        { pos: [-1.15, 0.05, 0.35], s: [1.15, 0.68, 1.05], m: bloomMat },
        { pos: [1.15, 0.1, -0.3], s: [1.2, 0.7, 1.1], m: bloomMat },
        { pos: [0.3, 0.42, 0.95], s: [1.05, 0.65, 0.95], m: marigoldMat },
        { pos: [-0.45, 0.35, -0.9], s: [1.1, 0.66, 0.95], m: deepLeaf },
        { pos: [-0.8, 0.48, 0.15], s: [0.85, 0.55, 0.85], m: bloomMat },
        { pos: [0.65, 0.52, 0.25], s: [0.82, 0.52, 0.82], m: lightLeaf },
      ]
    : [
        { pos: [0, 0.3, 0], s: [1.35, 1.15, 1.3], m: deepLeaf },
        { pos: [-1.05, -0.15, 0.4], s: [1.0, 0.88, 0.95], m: oliveLeaf },
        { pos: [1.02, -0.1, -0.35], s: [1.05, 0.9, 1.0], m: lightLeaf },
        { pos: [0.25, 0.65, 0.72], s: [0.92, 0.82, 0.88], m: lightLeaf },
        { pos: [-0.35, 0.55, -0.78], s: [0.95, 0.84, 0.9], m: deepLeaf },
        { pos: [0.15, 1.05, -0.05], s: [0.78, 0.72, 0.78], m: oliveLeaf },
      ];

  return (
    <group position={position} scale={scale}>
      <ContactShadow position={[0, 0.02, 0]} scale={[3.8, 3.8]} />
      <mesh position-y={1.55} material={trunkMat} castShadow>
        <cylinderGeometry args={[0.17, 0.3, 3.1, 7]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
      <mesh position={[-0.45, 2.65, 0.08]} rotation-z={0.58} material={trunkMat}>
        <cylinderGeometry args={[0.08, 0.14, 1.2, 6]} />
      </mesh>
      <mesh position={[0.45, 2.75, -0.1]} rotation-z={-0.54} material={trunkMat}>
        <cylinderGeometry args={[0.08, 0.14, 1.2, 6]} />
      </mesh>
      <group ref={canopyRef} position-y={3.45}>
        {clusters.map((cl, idx) => (
          <mesh key={idx} position={cl.pos} scale={cl.s} material={cl.m} castShadow>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------------- Storefront-specific procedural props ---------------- */

export function BakeryCase({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const counterMat = getToonMaterial(STREET_PALETTE.woodTeak, { rim: false });
  const glassMat = getToonMaterial("#D9F1F2", { rim: false });
  const pastryA = getToonMaterial(STREET_PALETTE.mustard, { rim: false });
  const pastryB = getToonMaterial(STREET_PALETTE.raniPink, { rim: false });

  return (
    <group position={position}>
      <mesh position-y={0.42} material={counterMat}>
        <boxGeometry args={[1.55, 0.84, 0.65]} />
        <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
      </mesh>
      <mesh position-y={1.06} material={glassMat}>
        <boxGeometry args={[1.45, 0.44, 0.58]} />
      </mesh>
      {[-0.45, 0, 0.45].map((x, i) => (
        <mesh key={x} position={[x, 1.0, 0.05]} material={i === 1 ? pastryB : pastryA}>
          <cylinderGeometry args={[0.14, 0.16, 0.18, 10]} />
        </mesh>
      ))}
    </group>
  );
}

export function FlowerGarlandStand({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const woodMat = getToonMaterial(STREET_PALETTE.woodTeak, { rim: false });
  const cols = [STREET_PALETTE.marigold, STREET_PALETTE.mustard, STREET_PALETTE.cream, STREET_PALETTE.raniPink];

  return (
    <group position={position}>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.95, 0]} material={woodMat}>
          <cylinderGeometry args={[0.04, 0.05, 1.9, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 1.85, 0]} material={woodMat}>
        <boxGeometry args={[1.5, 0.08, 0.08]} />
      </mesh>
      {[-0.45, -0.15, 0.15, 0.45].map((x, idx) => (
        <group key={x} position={[x, 1.32, 0.05]}>
          {[0, -0.26, -0.52, -0.78].map((y, j) => (
            <mesh key={j} position-y={y} material={getToonMaterial(cols[(idx + j) % cols.length], { rim: false })}>
              <sphereGeometry args={[0.095, 7, 6]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function TextileRack({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const frameMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const sareeCols = [STREET_PALETTE.raniPink, STREET_PALETTE.teal, STREET_PALETTE.mustard, STREET_PALETTE.vermilion];

  return (
    <group position={position}>
      <mesh position={[0, 1.75, 0]} material={frameMat}>
        <boxGeometry args={[1.7, 0.06, 0.06]} />
      </mesh>
      {[-0.55, -0.18, 0.18, 0.55].map((x, i) => (
        <mesh key={x} position={[x, 1.05, 0]} material={getToonMaterial(sareeCols[i], { rim: false })}>
          <boxGeometry args={[0.3, 1.35, 0.08]} />
          <Outlines thickness={0.015} color={STREET_PALETTE.charcoal} />
        </mesh>
      ))}
    </group>
  );
}

export function BookRack({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const woodMat = getToonMaterial(STREET_PALETTE.woodLight, { rim: false });
  const cols = [STREET_PALETTE.vermilion, STREET_PALETTE.teal, STREET_PALETTE.mustard, STREET_PALETTE.indigoWall];

  return (
    <group position={position}>
      <mesh position={[0, 0.78, -0.12]} material={woodMat}>
        <boxGeometry args={[1.5, 1.56, 0.36]} />
        <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
      </mesh>
      {[0.38, 0.85, 1.32].map((y, row) =>
        [-0.45, -0.22, 0, 0.22, 0.45].map((x, col) => (
          <mesh
            key={`${row}-${col}`}
            position={[x, y, 0.08]}
            material={getToonMaterial(cols[(row + col) % cols.length], { rim: false })}
          >
            <boxGeometry args={[0.16, 0.28, 0.12]} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function GrainSackCluster({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const sackMat = getToonMaterial("#C8A878", { rim: false });
  const grainMat = getToonMaterial(STREET_PALETTE.mustard, { rim: false });

  return (
    <group position={position}>
      {[-0.28, 0.28].map((x, i) => (
        <group key={x} position={[x, 0.28, i === 0 ? 0.08 : -0.08]}>
          <mesh scale={[1, 1.25, 0.9]} material={sackMat}>
            <sphereGeometry args={[0.26, 9, 8]} />
            <Outlines thickness={0.018} color={STREET_PALETTE.charcoal} />
          </mesh>
          <mesh position-y={0.26} material={grainMat}>
            <sphereGeometry args={[0.16, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function FruitBasketDisplay({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const basketMat = getToonMaterial(STREET_PALETTE.woodLight, { rim: false });
  const fruitCols = [STREET_PALETTE.marigold, STREET_PALETTE.vermilion, STREET_PALETTE.leafLight];

  return (
    <group position={position}>
      {[-0.36, 0.36].map((x, i) => (
        <group key={x} position={[x, 0.18, 0]}>
          <mesh material={basketMat}>
            <cylinderGeometry args={[0.3, 0.22, 0.34, 8]} />
          </mesh>
          <mesh position-y={0.22} material={getToonMaterial(fruitCols[i], { rim: false })}>
            <dodecahedronGeometry args={[0.24, 0]} />
          </mesh>
          <mesh position={[0.08, 0.32, 0.05]} material={getToonMaterial(fruitCols[(i + 1) % 3], { rim: false })}>
            <sphereGeometry args={[0.1, 7, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function WallMuralPanel({
  position = [0, 0, 0],
  rotationY = 0,
  variant = 0,
  width = 3.6,
  height = 1.9,
}: {
  position?: [number, number, number];
  rotationY?: number;
  variant?: number;
  width?: number;
  height?: number;
}) {
  const mat = useMemo(
    () =>
      getCachedStandardMaterial(`muralMat:${variant % 2}`, () => {
        const tex = getWallMuralTexture(variant);
        return new THREE.MeshBasicMaterial({ map: tex });
      }),
    [variant]
  );

  return (
    <mesh position={position} rotation-y={rotationY} material={mat}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}

/** Hanging colourful Kirana shop snack/sachet strips with gentle wind sway from top rod */
export function SachetStripRack({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const stripsRef = useRef<THREE.Group>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const matA = useMemo(
    () =>
      getCachedStandardMaterial("kirana:sachetA", () => {
        const tex = getSachetStripTexture(0);
        return new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
      }),
    []
  );
  const matB = useMemo(
    () =>
      getCachedStandardMaterial("kirana:sachetB", () => {
        const tex = getSachetStripTexture(1);
        return new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
      }),
    []
  );
  const rodMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });

  useFrame(() => {
    const grp = stripsRef.current;
    if (!grp || envAnim.tier === "low" || envAnim.tierBlend <= 0.005) return;
    grp.getWorldPosition(worldPos);
    const falloff = spatialFalloff(camDistSqTo(worldPos.x, worldPos.y, worldPos.z), 16, 36);
    if (falloff <= 0) return;
    const t = envAnim.time;
    grp.rotation.x = 0.045 * envAnim.windStrength * falloff * Math.sin(t * 2.3 + worldPos.z);
    recordEnvMetric("sachet-strips", 4, 0, 0);
  });

  return (
    <group position={position}>
      <mesh position={[0, 1.98, 0]} material={rodMat}>
        <boxGeometry args={[1.45, 0.05, 0.05]} />
      </mesh>
      <group ref={stripsRef} position={[0, 1.96, 0]}>
        {[-0.48, -0.16, 0.16, 0.48].map((x, i) => (
          <mesh key={x} position={[x, -0.58, 0]} material={i % 2 === 0 ? matA : matB}>
            <planeGeometry args={[0.26, 1.15]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Stationary Indian street-food / chaat stall counter (no wheels/vehicle) */
export function StreetFoodCounter({
  position = [0, 0, 0],
  accent = STREET_PALETTE.vermilion,
}: {
  position?: [number, number, number];
  accent?: string;
}) {
  const counterMat = getToonMaterial(accent, { rim: false });
  const topMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });
  const tawaMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const bowlCols = [STREET_PALETTE.mustard, STREET_PALETTE.leafGreen, STREET_PALETTE.vermilion];

  return (
    <group position={position}>
      <mesh
        position-y={0.44}
        geometry={getBevelledBoxGeo(1.72, 0.88, 0.68, 0.03)}
        material={counterMat}
      />
      <mesh
        position-y={0.91}
        geometry={getBevelledBoxGeo(1.82, 0.09, 0.78, 0.025)}
        material={topMat}
      />
      {/* Tawa griddle */}
      <mesh position={[-0.42, 0.99, 0]} material={tawaMat}>
        <cylinderGeometry args={[0.28, 0.28, 0.06, 12]} />
      </mesh>
      {/* Colourful chutney bowls & stacked plates */}
      {bowlCols.map((c, i) => (
        <mesh
          key={c}
          position={[0.15 + i * 0.24, 1.0, 0.06]}
          material={getToonMaterial(c, { rim: false })}
        >
          <cylinderGeometry args={[0.1, 0.07, 0.1, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export function HandPaintedStreetSign({
  position = [0, 0, 0],
  rotationY = 0,
  title,
  subtitle,
  tamil,
  bg = STREET_PALETTE.mustard,
  border = STREET_PALETTE.vermilion,
}: {
  position?: [number, number, number];
  rotationY?: number;
  title: string;
  subtitle?: string;
  tamil?: string;
  bg?: string;
  border?: string;
}) {
  const mat = useMemo(
    () =>
      getCachedStandardMaterial(
        `streetSign:${title}:${subtitle ?? ""}:${tamil ?? ""}:${bg}:${border}`,
        () => {
          const tex = getHandPaintedSignTexture({ title, subtitle, tamil, bg, border });
          return new THREE.MeshBasicMaterial({ map: tex });
        }
      ),
    [title, subtitle, tamil, bg, border]
  );

  const poleMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });

  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={1.35} material={poleMat}>
        <cylinderGeometry args={[0.06, 0.08, 2.7, 8]} />
      </mesh>
      <mesh position={[0, 2.45, 0.04]} material={mat}>
        <boxGeometry args={[2.15, 0.82, 0.08]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
    </group>
  );
}
