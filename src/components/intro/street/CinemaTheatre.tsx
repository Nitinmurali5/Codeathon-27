"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { CHAPTERS, rangeProgress, storyState } from "@/lib/storyState";
import { getGlowMaterial, getToonMaterial } from "../RelayTrack";
import {
  getAwningTexture,
  getHandPaintedSignTexture,
  getPlasterTexture,
  getRetroCinemaPosterTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { ToranBanner } from "./StreetDecorations";
import { ContactShadow, ForwardDebugArrow, PlanterPot } from "./StreetProps";
import { getBevelledBoxGeo } from "./streetGeometry";
import { isDebugCullingEnabled } from "./streetPlacement";

export function CinemaTheatre({
  position = [0, 0, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  const hourRef = useRef<THREE.Group>(null);
  const minRef = useRef<THREE.Group>(null);
  const lastStep = useRef(-1);

  const sprint = useMemo(() => CHAPTERS.find((c) => c.id === "sprint")!, []);

  const wallMat = useMemo(() => {
    const tex = getPlasterTexture(STREET_PALETTE.cream, STREET_PALETTE.vermilion);
    return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
  }, []);

  const marqueeSignMat = useMemo(() => {
    const tex = getHandPaintedSignTexture({
      title: "CODEATHON TALKIES",
      tamil: "கொண்டாட்டம் தியேட்டர்",
      subtitle: "30-HOUR MARATHON · HOUSEFULL",
      bg: STREET_PALETTE.vermilion,
      fg: STREET_PALETTE.cream,
      border: STREET_PALETTE.mustard,
      accent: STREET_PALETTE.mustard,
    });
    return new THREE.MeshBasicMaterial({ map: tex });
  }, []);

  const ticketSignMat = useMemo(() => {
    const tex = getHandPaintedSignTexture({
      title: "TICKETS",
      subtitle: "BALCONY & STALL",
      bg: STREET_PALETTE.mustard,
      fg: STREET_PALETTE.charcoal,
      border: STREET_PALETTE.teal,
    });
    return new THREE.MeshBasicMaterial({ map: tex });
  }, []);

  const canopyMat = useMemo(() => {
    const tex = getAwningTexture(STREET_PALETTE.raniPink, STREET_PALETTE.mustard);
    return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff", side: THREE.DoubleSide });
  }, []);

  const posterMats = useMemo(
    () =>
      [0, 1, 2, 3].map(
        (v) => new THREE.MeshBasicMaterial({ map: getRetroCinemaPosterTexture(v) })
      ),
    []
  );

  const tickMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const onColor = useMemo(() => new THREE.Color(STREET_PALETTE.mustard).multiplyScalar(1.45), []);
  const offColor = useMemo(() => new THREE.Color("#4A3A35"), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  useEffect(() => {
    return () => {
      wallMat.dispose();
      marqueeSignMat.dispose();
      ticketSignMat.dispose();
      canopyMat.dispose();
      posterMats.forEach((m) => m.dispose());
      tickMat.dispose();
    };
  }, [wallMat, marqueeSignMat, ticketSignMat, canopyMat, posterMats, tickMat]);

  useLayoutEffect(() => {
    const ticks = ticksRef.current;
    if (!ticks) return;
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      dummy.position.set(1.75 * Math.sin(a), 1.75 * Math.cos(a), 0);
      dummy.rotation.set(0, 0, -a);
      dummy.scale.set(1, i % 5 === 0 ? 1.6 : 1, 1);
      dummy.updateMatrix();
      ticks.setMatrixAt(i, dummy.matrix);
      ticks.setColorAt(i, offColor);
    }
    ticks.instanceMatrix.needsUpdate = true;
    if (ticks.instanceColor) ticks.instanceColor.needsUpdate = true;
    ticks.computeBoundingBox();
    ticks.computeBoundingSphere();
    lastStep.current = 0;
  }, [dummy, offColor]);

  useFrame(() => {
    const progress = 30 * rangeProgress(storyState.p, sprint.from + 0.01, sprint.to - 0.01);
    const ticks = ticksRef.current;

    if (ticks) {
      const litCount = Math.floor(progress + 0.001);
      if (litCount !== lastStep.current) {
        for (let i = 0; i < 30; i++) {
          ticks.setColorAt(i, i < litCount ? onColor : offColor);
        }
        if (ticks.instanceColor) ticks.instanceColor.needsUpdate = true;
        lastStep.current = litCount;
      }
    }

    if (hourRef.current) hourRef.current.rotation.z = -(progress / 12) * Math.PI * 2;
    if (minRef.current) minRef.current.rotation.z = -progress * Math.PI * 2;
  });

  const redMat = getToonMaterial(STREET_PALETTE.vermilion, { rim: false });
  const tealMat = getToonMaterial(STREET_PALETTE.teal, { rim: false });
  const goldMat = getToonMaterial(STREET_PALETTE.mustard, { rim: false });
  const darkMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const creamMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });
  const stepMat = getToonMaterial(STREET_PALETTE.curbStone, { rim: false });
  const bulbGlow = getGlowMaterial(STREET_PALETTE.mustard, 1.35);

  return (
    <group position={position} rotation-y={rotationY}>
      <ForwardDebugArrow position={[0, 2.6, 5.8]} />
      <ContactShadow position={[0, 0.02, 0.4]} scale={[16.2, 11.2]} />
      {/* Grounded stone terrace & lobby steps */}
      <mesh
        position={[0, -0.45, 0]}
        geometry={getBevelledBoxGeo(14.8, 0.9, 9.2, 0.06)}
        material={stepMat}
      />
      <mesh
        position={[0, 0.14, 4.9]}
        geometry={getBevelledBoxGeo(7.8, 0.28, 1.6, 0.04)}
        material={stepMat}
      />

      {/* Main bevelled Retro Cinema Auditorium */}
      <mesh
        position={[0, 4.6, 0]}
        geometry={getBevelledBoxGeo(13.6, 9.2, 7.8, 0.12)}
        material={wallMat}
        castShadow
        receiveShadow
      >
        <Outlines thickness={0.035} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Stepped Art-Deco Desi facade fins */}
      {[-5.2, 5.2].map((x) => (
        <mesh key={x} position={[x, 5.1, 3.95]} material={tealMat}>
          <boxGeometry args={[1.6, 10.2, 0.5]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
      ))}
      <mesh position={[0, 9.8, 3.95]} material={redMat}>
        <boxGeometry args={[9.2, 1.3, 0.6]} />
        <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Integrated 30-Hour Clocktower */}
      <group position={[0, 12.2, 3.3]}>
        <mesh material={wallMat}>
          <boxGeometry args={[4.8, 4.8, 2.2]} />
          <Outlines thickness={0.035} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position-y={2.75} material={goldMat}>
          <cylinderGeometry args={[1.8, 2.1, 0.7, 8]} />
        </mesh>
        <mesh position-y={3.65} material={redMat}>
          <sphereGeometry args={[1.45, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position-y={5.15} material={goldMat}>
          <coneGeometry args={[0.25, 1.1, 8]} />
        </mesh>

        {/* 30-Hour Animated Clock Dial */}
        <group position={[0, 0.1, 1.18]}>
          <mesh rotation-x={Math.PI / 2} material={darkMat}>
            <cylinderGeometry args={[2.1, 2.1, 0.14, 24]} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-z={0.06} material={creamMat}>
            <cylinderGeometry args={[1.92, 1.92, 0.08, 24]} />
          </mesh>
          <mesh material={redMat}>
            <torusGeometry args={[2.06, 0.14, 8, 32]} />
          </mesh>
          <instancedMesh ref={ticksRef} args={[undefined, tickMat, 30]} position-z={0.12} frustumCulled={!debugCulling}>
            <boxGeometry args={[0.07, 0.22, 0.05]} />
          </instancedMesh>
          <group ref={hourRef} position-z={0.16}>
            <mesh position-y={0.5} material={darkMat}>
              <boxGeometry args={[0.12, 1.0, 0.05]} />
            </mesh>
          </group>
          <group ref={minRef} position-z={0.19}>
            <mesh position-y={0.72} material={redMat}>
              <boxGeometry args={[0.07, 1.44, 0.05]} />
            </mesh>
          </group>
          <mesh position-z={0.22} material={goldMat}>
            <sphereGeometry args={[0.14, 10, 8]} />
          </mesh>
        </group>
      </group>

      {/* Giant Illuminated Cinema Marquee Board */}
      <mesh position={[0, 6.8, 4.15]} material={marqueeSignMat}>
        <boxGeometry args={[9.4, 2.8, 0.24]} />
        <Outlines thickness={0.035} color={STREET_PALETTE.charcoal} />
      </mesh>
      {[-4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2].map((bx) => (
        <group key={bx}>
          <mesh position={[bx, 8.32, 4.22]} material={bulbGlow}>
            <sphereGeometry args={[0.1, 8, 6]} />
          </mesh>
          <mesh position={[bx, 5.28, 4.22]} material={bulbGlow}>
            <sphereGeometry args={[0.1, 8, 6]} />
          </mesh>
        </group>
      ))}

      {/* Entrance striped canopy & Toran */}
      <mesh position={[0, 3.85, 4.9]} rotation-x={0.18} material={canopyMat}>
        <boxGeometry args={[7.4, 0.16, 2.2]} />
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
      <ToranBanner position={[0, 3.35, 5.75]} width={6.8} />

      {/* 4 Retro Cinema Poster Display Cases */}
      {[-5.1, -2.55, 2.55, 5.1].map((px, i) => (
        <group key={i} position={[px, 2.1, 4.02]}>
          <mesh material={goldMat}>
            <boxGeometry args={[1.65, 2.38, 0.14]} />
          </mesh>
          <mesh position-z={0.08} material={posterMats[i]}>
            <planeGeometry args={[1.45, 2.15]} />
          </mesh>
        </group>
      ))}

      {/* Ticket Counter Kiosk flanking entrance */}
      <group position={[-1.4, 0.28, 4.5]}>
        <mesh position-y={0.95} material={tealMat}>
          <boxGeometry args={[1.35, 1.9, 0.85]} />
          <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position={[0, 1.15, 0.44]} material={darkMat}>
          <boxGeometry args={[0.85, 0.65, 0.05]} />
        </mesh>
        <mesh position={[0, 1.95, 0.46]} material={ticketSignMat}>
          <boxGeometry args={[1.25, 0.42, 0.08]} />
        </mesh>
      </group>

      {/* Lobby entrance portal */}
      <mesh position={[0.6, 1.75, 3.92]} material={darkMat}>
        <boxGeometry args={[2.6, 3.1, 0.2]} />
      </mesh>

      <PlanterPot position={[-6.4, 0, 4.6]} scale={1.15} flowerColor={STREET_PALETTE.raniPink} />
      <PlanterPot position={[6.4, 0, 4.6]} scale={1.15} flowerColor={STREET_PALETTE.marigold} />
    </group>
  );
}
