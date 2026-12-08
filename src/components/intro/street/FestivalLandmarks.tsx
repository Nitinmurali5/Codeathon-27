"use client";

import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { CHAPTERS, LANDMARKS, rangeProgress, storyState } from "@/lib/storyState";
import {
  getGlowMaterial,
  getToonMaterial,
  seededRandom,
  trackPoint,
  trackYaw,
} from "../RelayTrack";
import {
  getCachedStandardMaterial,
  getFloralMotifTexture,
  getHandPaintedSignTexture,
} from "../textures/proceduralTextures";
import { getCachedStreetGeometry } from "./streetGeometry";
import { STREET_PALETTE } from "./streetPalette";
import { FestivalArch } from "./FestivalArch";
import { SriEshwarGatewayArch } from "./SriEshwarGatewayArch";
import { ChaiStall } from "./ChaiStall";
import { CinemaTheatre } from "./CinemaTheatre";
import { StreetBuilding } from "./StreetBuilding";
import {
  BuntingString,
  FairyLightString,
  MarigoldGarland,
  RangoliMedallion,
  ToranBanner,
} from "./StreetDecorations";
import {
  DecorativePillar,
  HandPaintedStreetSign,
  HangingLantern,
  PlanterPot,
  StreetBench,
  StreetTree,
  WallMuralPanel,
  WoodenCrate,
} from "./StreetProps";
import { inwardRoadYaw, isDebugCullingEnabled, streetSidePlacement } from "./streetPlacement";
import {
  ChaiCornerHybridPlaza,
  ENABLE_CHAI_CORNER_HYBRID,
} from "./HybridChaiCornerAssets";
import { camDistSqTo, envAnim, recordEnvMetric, spatialFalloff } from "./streetEnvironmentAnim";

function LandmarkStartEntrance() {
  const u = LANDMARKS.start + 0.012;
  const pos = useMemo(() => trackPoint(u, 0, 0), [u]);
  const yaw = useMemo(() => trackYaw(u), [u]);

  const leftHouse = useMemo(() => streetSidePlacement(LANDMARKS.start + 0.008, -1, 10.4, 0.16), []);
  const rightHouse = useMemo(() => streetSidePlacement(LANDMARKS.start + 0.008, 1, 10.4, 0.16), []);
  const leftPillar = useMemo(() => trackPoint(LANDMARKS.start + 0.004, -5.2, 0.16), []);
  const rightSign = useMemo(() => streetSidePlacement(LANDMARKS.start + 0.004, 1, 5.2, 0.16), []);
  const treeL = useMemo(() => new THREE.Vector3(-8.8, 0.08, 10.6), []);
  const treeR = useMemo(() => trackPoint(LANDMARKS.start + 0.028, 9.6, 0.08), []);
  const spanL = useMemo(() => trackPoint(LANDMARKS.start + 0.026, -7.2, 6.2), []);
  const spanR = useMemo(() => trackPoint(LANDMARKS.start + 0.026, 7.2, 6.2), []);

  return (
    <group>
      <FestivalArch
        position={[pos.x, pos.y, pos.z]}
        rotationY={yaw + Math.PI}
        span={8.2}
        height={6.2}
        title="CODEATHON 27"
        subtitle="BAZAAR BUILD RELAY"
        primaryColor={STREET_PALETTE.vermilion}
        secondaryColor={STREET_PALETTE.mustard}
        accentColor={STREET_PALETTE.teal}
      />

      <BuntingString
        start={[spanL.x, spanL.y, spanL.z]}
        end={[spanR.x, spanR.y, spanR.z]}
        sag={0.7}
        count={16}
        phase={0.3}
      />

      {/* Colourful entrance flanking houses facing inward toward the road */}
      <StreetBuilding
        position={leftHouse.pos}
        rotationY={leftHouse.rotY}
        width={5.8}
        floors={2}
        styleVariant="heritage"
        wallColor={STREET_PALETTE.ochreWall}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.teal}
        accentColor={STREET_PALETTE.vermilion}
        hasBougainvillea
        shopCategory="flowers"
        shopTitle="MADURAI FLOWERS"
        shopTamil="பூக்கடை"
        shopSubtitle="FRESH GARLANDS"
      />
      <StreetBuilding
        position={rightHouse.pos}
        rotationY={rightHouse.rotY}
        width={5.8}
        floors={2}
        styleVariant="traditional"
        wallColor={STREET_PALETTE.teal}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.woodTeak}
        accentColor={STREET_PALETTE.mustard}
        hasWaterTank
        shopCategory="books"
        shopTitle="ANNA BOOK DEPOT"
        shopSubtitle="ZINES & TECH"
      />

      <group position={[leftPillar.x, leftPillar.y, leftPillar.z]} rotation-y={yaw + Math.PI}>
        <DecorativePillar height={3.6} accent={STREET_PALETTE.raniPink} />
        <PlanterPot position={[0.9, 0, 0.6]} flowerColor={STREET_PALETTE.marigold} />
      </group>
      <group position={rightSign.pos} rotation-y={rightSign.rotY + 0.35}>
        <HandPaintedStreetSign
          title="RELAY MARG"
          tamil="வணக்கம் டா மாப்ள"
          subtitle="START LINE"
          bg={STREET_PALETTE.cream}
          border={STREET_PALETTE.teal}
        />
        <PlanterPot position={[-0.9, 0, 0.6]} flowerColor={STREET_PALETTE.raniPink} />
      </group>

      <StreetTree position={[treeL.x, treeL.y, treeL.z]} scale={1.1} gulmohar />
      <StreetTree position={[treeR.x, treeR.y, treeR.z]} scale={1.05} />
    </group>
  );
}

function LandmarkChaiCorner() {
  const u = 0.205;
  const stall = useMemo(() => streetSidePlacement(u, 1, 9.2, 0.16), [u]);
  const backHouse = useMemo(() => streetSidePlacement(u + 0.008, 1, 13.8, 0.16), [u]);
  const bakery = useMemo(() => streetSidePlacement(u - 0.022, 1, 10.0, 0.16), [u]);
  const leftHouse = useMemo(() => streetSidePlacement(u + 0.015, -1, 12.8, 0.16), [u]);
  const sign = useMemo(() => streetSidePlacement(u - 0.014, 1, 5.4, 0.16), [u]);
  const bench = useMemo(() => streetSidePlacement(u + 0.006, -1, 5.8, 0.16), [u]);
  const treeL = useMemo(() => trackPoint(u - 0.012, -8.5, 0.08), [u]);
  const treeR = useMemo(() => trackPoint(u + 0.024, 9.8, 0.08), [u]);

  const proceduralStallAndSeating = (
    <>
      <ChaiStall
        position={stall.pos}
        rotationY={stall.rotY}
      />
      <group position={bench.pos} rotation-y={bench.rotY}>
        <StreetBench color={STREET_PALETTE.teal} />
        <PlanterPot position={[1.35, 0, 0]} flowerColor={STREET_PALETTE.marigold} />
      </group>
    </>
  );

  const proceduralPlazaBuildings = (
    <>
      <StreetBuilding
        position={bakery.pos}
        rotationY={bakery.rotY}
        width={5.4}
        floors={2}
        styleVariant="market"
        wallColor={STREET_PALETTE.blushWall}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.teal}
        accentColor={STREET_PALETTE.raniPink}
        hasExternalStairs
        shopCategory="bakery"
        shopTitle="PREETHI BAKES"
        shopTamil="பிரீத்தி பேக்ஸ்"
        shopSubtitle="BUN MASKA & PUFFS"
      />

      <StreetBuilding
        position={backHouse.pos}
        rotationY={backHouse.rotY}
        width={6.4}
        floors={3}
        styleVariant="traditional"
        wallColor={STREET_PALETTE.whiteWash}
        trimColor={STREET_PALETTE.terracotta}
        shutterColor={STREET_PALETTE.indigoWall}
        accentColor={STREET_PALETTE.mustard}
        hasWaterTank
        hasBougainvillea
        hasShop={false}
      />

      {/* Left side setback at -12.8 facing inward toward the Chai plaza */}
      <StreetBuilding
        position={leftHouse.pos}
        rotationY={leftHouse.rotY}
        width={5.6}
        floors={2}
        styleVariant="traditional"
        wallColor={STREET_PALETTE.sageWall}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.vermilion}
        accentColor={STREET_PALETTE.mustard}
        hasShop={false}
      />
    </>
  );

  return (
    <group>
      {ENABLE_CHAI_CORNER_HYBRID ? (
        <ChaiCornerHybridPlaza
          proceduralFallback={
            <>
              {proceduralStallAndSeating}
              {proceduralPlazaBuildings}
            </>
          }
          proceduralStallFallback={proceduralStallAndSeating}
        />
      ) : (
        <>
          {proceduralStallAndSeating}
          {proceduralPlazaBuildings}
        </>
      )}

      <HandPaintedStreetSign
        position={sign.pos}
        rotationY={sign.rotY + 0.45}
        title="CHAI STREET"
        tamil="தேநீர் தெரு"
        subtitle="ROUND 01 HANGOUT"
        bg={STREET_PALETTE.mustard}
        border={STREET_PALETTE.vermilion}
      />

      <StreetTree position={[treeL.x, treeL.y, treeL.z]} scale={1.15} gulmohar />
      <StreetTree position={[treeR.x, treeR.y, treeR.z]} scale={1.0} />
    </group>
  );
}

function LandmarkMarketplace() {
  const u = LANDMARKS.fork;

  const leftA = useMemo(() => streetSidePlacement(u - 0.022, -1, 10.0, 0.16), [u]);
  const leftB = useMemo(() => streetSidePlacement(u, -1, 10.0, 0.16), [u]);
  const leftC = useMemo(() => streetSidePlacement(u + 0.022, -1, 10.0, 0.16), [u]);
  const rightA = useMemo(() => streetSidePlacement(u - 0.022, 1, 10.0, 0.16), [u]);
  const rightB = useMemo(() => streetSidePlacement(u, 1, 10.0, 0.16), [u]);
  const rightC = useMemo(() => streetSidePlacement(u + 0.022, 1, 10.0, 0.16), [u]);

  const spanL1 = useMemo(() => trackPoint(u - 0.018, -7.2, 6.4), [u]);
  const spanR1 = useMemo(() => trackPoint(u - 0.018, 7.2, 6.4), [u]);
  const spanL2 = useMemo(() => trackPoint(u + 0.002, -7.2, 6.6), [u]);
  const spanR2 = useMemo(() => trackPoint(u + 0.002, 7.2, 6.6), [u]);
  const spanL3 = useMemo(() => trackPoint(u + 0.022, -7.2, 6.3), [u]);
  const spanR3 = useMemo(() => trackPoint(u + 0.022, 7.2, 6.3), [u]);

  return (
    <group>
      <StreetBuilding
        position={leftA.pos}
        rotationY={leftA.rotY}
        width={5.2}
        floors={2}
        styleVariant="market"
        wallColor={STREET_PALETTE.raniPink}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.mustard}
        accentColor={STREET_PALETTE.teal}
        shopCategory="textiles"
        shopTitle="MEGALA TEXTILES"
        shopTamil="பட்டு சேலைகள்"
        shopSubtitle="HANDLOOM & SILK"
      />
      <StreetBuilding
        position={leftB.pos}
        rotationY={leftB.rotY}
        width={5.2}
        floors={3}
        styleVariant="heritage"
        wallColor={STREET_PALETTE.mustard}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.vermilion}
        accentColor={STREET_PALETTE.raniPink}
        useBrick
        hasWaterTank
        shopCategory="records"
        shopTitle="PAAPPA SOUND SERVICE"
        shopSubtitle="RETRO VINYL & BEATS"
      />
      <StreetBuilding
        position={leftC.pos}
        rotationY={leftC.rotY}
        width={5.0}
        floors={1}
        styleVariant="commercial"
        wallColor={STREET_PALETTE.whiteWash}
        trimColor={STREET_PALETTE.vermilion}
        shutterColor={STREET_PALETTE.teal}
        accentColor={STREET_PALETTE.mustard}
        shopCategory="juice"
        shopTitle="MOORTHY ANNA PALA KADAI"
        shopSubtitle="MANGO & SUGARCANE"
      />

      <StreetBuilding
        position={rightA.pos}
        rotationY={rightA.rotY}
        width={5.2}
        floors={2}
        styleVariant="market"
        wallColor={STREET_PALETTE.teal}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.mustard}
        accentColor={STREET_PALETTE.vermilion}
        hasExternalStairs
        shopCategory="flowers"
        shopTitle="DEVI FLOWER MART"
        shopTamil="பூ மாலை"
        shopSubtitle="MARIGOLD & JASMINE"
      />
      <StreetBuilding
        position={rightB.pos}
        rotationY={rightB.rotY}
        width={5.2}
        floors={2}
        styleVariant="traditional"
        wallColor={STREET_PALETTE.terracotta}
        trimColor={STREET_PALETTE.cream}
        shutterColor={STREET_PALETTE.teal}
        accentColor={STREET_PALETTE.mustard}
        hasBougainvillea
        shopCategory="kirana"
        shopTitle="MURUGAN KIRANA"
        shopTamil="மளிகை கடை"
        shopSubtitle="SPICES & PROVISIONS"
      />
      <StreetBuilding
        position={rightC.pos}
        rotationY={rightC.rotY}
        width={5.0}
        floors={2}
        styleVariant="commercial"
        wallColor={STREET_PALETTE.ochreWall}
        trimColor={STREET_PALETTE.charcoal}
        shutterColor={STREET_PALETTE.vermilion}
        accentColor={STREET_PALETTE.teal}
        shopCategory="streetfood"
        shopTitle="ANNA TIFFIN & CHAAT"
        shopTamil="சுவை உணவகம்"
        shopSubtitle="DOSA & FILTER KAAPI"
      />

      {/* Overhead bustling bazaar canopy */}
      <BuntingString
        start={[spanL1.x, spanL1.y, spanL1.z]}
        end={[spanR1.x, spanR1.y, spanR1.z]}
        sag={0.9}
        count={16}
        phase={0.5}
      />
      <MarigoldGarland
        start={[spanL2.x, spanL2.y, spanL2.z]}
        end={[spanR2.x, spanR2.y, spanR2.z]}
        sag={0.8}
        count={16}
        phase={1.1}
      />
      <BuntingString
        start={[spanL3.x, spanL3.y, spanL3.z]}
        end={[spanR3.x, spanR3.y, spanR3.z]}
        sag={0.85}
        count={16}
        phase={2.0}
      />
      <FairyLightString
        start={[spanL1.x, spanL1.y - 0.3, spanL1.z]}
        end={[spanR2.x, spanR2.y - 0.3, spanR2.z]}
        sag={0.95}
        count={14}
      />
    </group>
  );
}

function LandmarkFestivalCourtyard() {
  const u = LANDMARKS.pass - 0.015;
  const center = useMemo(() => trackPoint(u, 0, 0.02), [u]);
  const yaw = useMemo(() => trackYaw(u), [u]);
  const flameRefs = useRef<(THREE.Mesh | null)[]>([]);

  const diyaMat = getToonMaterial(STREET_PALETTE.mustard, { rim: false });
  const flameMat = getGlowMaterial(STREET_PALETTE.marigold, 1.45);

  const cornerAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  const r = 12.2;

  useFrame(() => {
    if (envAnim.tierBlend <= 0.005) return;
    const falloff = spatialFalloff(camDistSqTo(center.x, center.y, center.z), 26, 62);
    if (falloff <= 0) return;
    const t = envAnim.time;
    flameRefs.current.forEach((m, i) => {
      if (!m) return;
      const pulse = 0.88 + 0.2 * Math.sin(t * 4.2 + i * 1.4);
      m.scale.set(0.95, pulse, 0.95);
    });
    recordEnvMetric("courtyard-diyas", 4, 0, 0);
  });

  return (
    <group position={[center.x, center.y, center.z]} rotation-y={yaw}>
      <RangoliMedallion position={[0, 0.035, 0]} size={8.8} variant={0} />

      {cornerAngles.map((ang, i) => {
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        return (
          <group key={i} position={[px, 0, pz]}>
            <DecorativePillar
              height={6.8}
              color={STREET_PALETTE.cream}
              accent={i % 2 === 0 ? STREET_PALETTE.vermilion : STREET_PALETTE.teal}
            />
            <HangingLantern
              position={[0, 5.4, 0]}
              color={i % 2 === 0 ? STREET_PALETTE.raniPink : STREET_PALETTE.mustard}
              scale={1.05}
            />
            <group position={[-Math.cos(ang) * 1.4, 0, -Math.sin(ang) * 1.4]}>
              <mesh position-y={0.45} material={diyaMat}>
                <cylinderGeometry args={[0.24, 0.34, 0.9, 8]} />
              </mesh>
              <mesh
                ref={(el) => {
                  flameRefs.current[i] = el;
                }}
                position-y={1.02}
                material={flameMat}
              >
                <octahedronGeometry args={[0.16, 0]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Outer perimeter heritage houses framing the open courtyard */}
      <StreetBuilding
        position={[-16.2, 0.14, -4]}
        rotationY={Math.PI / 2}
        width={6.2}
        floors={2}
        styleVariant="heritage"
        wallColor={STREET_PALETTE.ochreWall}
        trimColor={STREET_PALETTE.cream}
        accentColor={STREET_PALETTE.vermilion}
        hasBougainvillea
        hasShop={false}
      />
      <StreetBuilding
        position={[16.2, 0.14, 4]}
        rotationY={-Math.PI / 2}
        width={6.2}
        floors={2}
        styleVariant="heritage"
        wallColor={STREET_PALETTE.teal}
        trimColor={STREET_PALETTE.cream}
        accentColor={STREET_PALETTE.mustard}
        hasBougainvillea
        hasShop={false}
      />

      <BuntingString
        start={[Math.cos(cornerAngles[0]) * r, 6.6, Math.sin(cornerAngles[0]) * r]}
        end={[Math.cos(cornerAngles[2]) * r, 6.6, Math.sin(cornerAngles[2]) * r]}
        sag={1.5}
        count={22}
        phase={0.2}
      />
      <BuntingString
        start={[Math.cos(cornerAngles[1]) * r, 6.6, Math.sin(cornerAngles[1]) * r]}
        end={[Math.cos(cornerAngles[3]) * r, 6.6, Math.sin(cornerAngles[3]) * r]}
        sag={1.5}
        count={22}
        phase={1.4}
      />
      <FairyLightString
        start={[Math.cos(cornerAngles[0]) * r, 6.3, Math.sin(cornerAngles[0]) * r]}
        end={[Math.cos(cornerAngles[1]) * r, 6.3, Math.sin(cornerAngles[1]) * r]}
        sag={0.9}
        count={14}
      />
      <FairyLightString
        start={[Math.cos(cornerAngles[2]) * r, 6.3, Math.sin(cornerAngles[2]) * r]}
        end={[Math.cos(cornerAngles[3]) * r, 6.3, Math.sin(cornerAngles[3]) * r]}
        sag={0.9}
        count={14}
      />

      <StreetBench position={[-13.5, 0.14, 2]} rotationY={Math.PI / 2} color={STREET_PALETTE.vermilion} />
      <StreetBench position={[13.5, 0.14, -2]} rotationY={-Math.PI / 2} color={STREET_PALETTE.mustard} />
      <StreetTree position={[-14.2, 0.08, 7.5]} scale={1.15} gulmohar />
      <StreetTree position={[14.2, 0.08, -7.5]} scale={1.1} />
      <WoodenCrate position={[13.2, 0.14, 2.4]} color={STREET_PALETTE.terracotta} />
    </group>
  );
}

function LandmarkCinemaSquare() {
  const u = LANDMARKS.arena;
  const cinema = useMemo(() => streetSidePlacement(u, 1, 12.8, 0.16), [u]);
  const leftBench = useMemo(() => streetSidePlacement(u, -1, 6.2, 0.16), [u]);
  const leftBackHouse = useMemo(() => streetSidePlacement(u + 0.008, -1, 15.6, 0.16), [u]);
  const sign = useMemo(() => streetSidePlacement(u - 0.024, 1, 5.6, 0.16), [u]);
  const treeL = useMemo(() => trackPoint(u - 0.022, -11.5, 0.08), [u]);
  const treeR = useMemo(() => trackPoint(u + 0.026, -11.5, 0.08), [u]);

  return (
    <group>
      {/* Retro Indian Cinema Theatre + 30-hour Clocktower facing inward across the square */}
      <CinemaTheatre
        position={cinema.pos}
        rotationY={cinema.rotY}
      />

      {/* Open promenade benches on left facing inward */}
      <group position={leftBench.pos} rotation-y={leftBench.rotY}>
        <StreetBench position={[-2.4, 0, 0]} color={STREET_PALETTE.raniPink} />
        <StreetBench position={[2.4, 0, 0]} color={STREET_PALETTE.teal} />
        <PlanterPot position={[0, 0, 0.4]} flowerColor={STREET_PALETTE.marigold} />
      </group>

      {/* Low setback building behind left plaza edge facing inward */}
      <StreetBuilding
        position={leftBackHouse.pos}
        rotationY={leftBackHouse.rotY}
        width={6.0}
        floors={2}
        styleVariant="commercial"
        wallColor={STREET_PALETTE.sageWall}
        trimColor={STREET_PALETTE.cream}
        accentColor={STREET_PALETTE.mustard}
        shopCategory="shutter"
        shopTitle="TALKIES ARCADE"
        shopSubtitle="OPEN 24 HOURS"
      />

      <HandPaintedStreetSign
        position={sign.pos}
        rotationY={sign.rotY + 0.45}
        title="TALKIES CHOWK"
        tamil="சினிமா சதுக்கம்"
        subtitle="8-HOUR SPRINT"
        bg={STREET_PALETTE.vermilion}
        border={STREET_PALETTE.mustard}
      />

      <StreetTree position={[treeL.x, treeL.y, treeL.z]} scale={1.1} gulmohar />
      <StreetTree position={[treeR.x, treeR.y, treeR.z]} scale={1.1} />
    </group>
  );
}

function FestivalConfettiBurst() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(() => {
    const rand = seededRandom(77);
    const colors = [
      STREET_PALETTE.mustard,
      STREET_PALETTE.vermilion,
      STREET_PALETTE.raniPink,
      STREET_PALETTE.teal,
      STREET_PALETTE.cream,
      "#C76D45",
    ].map((c) => new THREE.Color(c));

    return Array.from({ length: 340 }, () => ({
      v: new THREE.Vector3((rand() - 0.5) * 19, 8.5 + 12.5 * rand(), (rand() - 0.5) * 17),
      spin: new THREE.Vector3(6 * rand(), 6 * rand(), 6 * rand()),
      c: colors[Math.floor(rand() * colors.length)],
      d: rand(),
    }));
  }, []);

  const origin = useMemo(() => trackPoint(LANDMARKS.finish, 0, 6.2), []);
  const mat = useMemo(
    () =>
      getCachedStandardMaterial(
        "finale:confettiMat",
        () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
      ),
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colored = useRef(false);
  const hidden = useRef(false);
  const finish = useMemo(() => CHAPTERS.find((c) => c.id === "finish")!, []);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  useLayoutEffect(() => {
    const inst = ref.current;
    if (!inst) return;
    particles.forEach((pt, idx) => {
      dummy.position.copy(origin);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(0.0001);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      inst.setColorAt(idx, pt.c);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.boundingSphere = new THREE.Sphere(new THREE.Vector3(origin.x, origin.y - 6, origin.z), 65);
    inst.boundingBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(origin.x, origin.y - 6, origin.z),
      new THREE.Vector3(36, 80, 36)
    );
    colored.current = true;
  }, [particles, origin, dummy]);

  useFrame(() => {
    const inst = ref.current;
    if (!inst) return;
    const u = 9 * rangeProgress(storyState.p, finish.from + 0.065, finish.to);
    if (u === 0) {
      if (!hidden.current) {
        inst.visible = false;
        hidden.current = true;
      }
      return;
    }
    inst.visible = true;
    hidden.current = false;

    const activeCount = envAnim.tier === "low" ? 130 : envAnim.tier === "medium" ? 230 : 340;
    inst.count = activeCount;
    const t = envAnim.time;
    const windDrift = 0.28 * envAnim.windStrength;

    for (let idx = 0; idx < activeCount; idx++) {
      const pt = particles[idx];
      const r = Math.max(u - 0.5 * pt.d, 0);
      const decay = 1 - Math.exp(-1.4 * r);
      dummy.position.set(
        origin.x + (pt.v.x / 1.4) * decay + windDrift * r * envAnim.windDirX,
        origin.y + (pt.v.y / 1.4) * decay - 0.78 * r * r + 0.1 * Math.sin(3 * t + idx) * r,
        origin.z + (pt.v.z / 1.4) * decay + windDrift * r * envAnim.windDirZ
      );
      dummy.rotation.set(pt.spin.x * t, pt.spin.y * t, pt.spin.z * t);
      dummy.scale.setScalar(r > 0 && r < 8.5 ? 1 : 0.0001);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      if (!colored.current) inst.setColorAt(idx, pt.c);
    }
    colored.current = true;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    recordEnvMetric("finale-confetti", 0, activeCount, 1);
  });

  return (
    <instancedMesh ref={ref} args={[undefined, mat, 340]} frustumCulled={!debugCulling}>
      <planeGeometry args={[0.22, 0.32]} />
    </instancedMesh>
  );
}

function GoldenKalashTrophy() {
  const latheGeo = useMemo(
    () =>
      getCachedStreetGeometry("finale:kalashLatheGeo", () => {
        const profile = [
          [0, 0],
          [0.88, 0],
          [0.88, 0.25],
          [0.34, 0.36],
          [0.22, 0.88],
          [0.34, 1.2],
          [0.92, 1.6],
          [1.02, 2.48],
          [0.92, 2.52],
          [0, 2.52],
        ].map(([x, y]) => new THREE.Vector2(x, y));
        return new THREE.LatheGeometry(profile, 22);
      }),
    []
  );

  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current && !storyState.reduced) {
      ref.current.rotation.y = 0.55 * clock.elapsedTime;
    }
  });

  const gold = getToonMaterial(STREET_PALETTE.mustard, { emissive: STREET_PALETTE.marigold, glow: 0.18 });
  const red = getToonMaterial(STREET_PALETTE.vermilion);

  return (
    <group ref={ref}>
      <mesh geometry={latheGeo} material={gold}>
        <Outlines thickness={0.04} color={STREET_PALETTE.charcoal} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[1.1 * side, 1.92, 0]}
          rotation-y={side > 0 ? 0 : Math.PI}
          material={gold}
        >
          <torusGeometry args={[0.36, 0.085, 8, 16, 1.2 * Math.PI]} />
          <Outlines thickness={0.035} color={STREET_PALETTE.charcoal} />
        </mesh>
      ))}
      <mesh material={red} position-y={2.85}>
        <octahedronGeometry args={[0.3, 0]} />
      </mesh>
    </group>
  );
}

function LandmarkFinaleStage() {
  const u = LANDMARKS.finish;
  const gateU = u - 0.011;
  const stageU = 0.99;
  const gatePos = useMemo(() => trackPoint(gateU, 0, 0), [gateU]);
  const stagePos = useMemo(() => trackPoint(stageU, 0, 0.05), [stageU]);
  const trophyPos = useMemo(() => trackPoint(u + 0.014, -4.8, 0), [u]);
  const leftBldg = useMemo(() => streetSidePlacement(u + 0.01, -1, 14.2, 0.16), [u]);
  const rightBldg = useMemo(() => streetSidePlacement(u + 0.01, 1, 14.2, 0.16), [u]);
  const gateYaw = useMemo(() => trackYaw(gateU), [gateU]);
  const stageYaw = useMemo(() => trackYaw(stageU) + Math.PI, [stageU]);

  const stageSignMat = useMemo(
    () =>
      getCachedStandardMaterial("finale:stageSign", () => {
        const tex = getHandPaintedSignTexture({
          title: "UTSAV FINALE STAGE",
          tamil: "விழா மேடை · வெற்றி",
          subtitle: "SHIP THE FUTURE · 27",
          bg: STREET_PALETTE.raniPink,
          fg: STREET_PALETTE.cream,
          border: STREET_PALETTE.mustard,
          accent: STREET_PALETTE.mustard,
        });
        return new THREE.MeshBasicMaterial({ map: tex });
      }),
    []
  );

  const floralMat = useMemo(
    () =>
      getCachedStandardMaterial("finale:floral", () => {
        const tex = getFloralMotifTexture(STREET_PALETTE.vermilion, STREET_PALETTE.mustard);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const goldMat = getToonMaterial(STREET_PALETTE.mustard, { rim: false });
  const tealMat = getToonMaterial(STREET_PALETTE.teal, { rim: false });
  const creamMat = getToonMaterial(STREET_PALETTE.cream, { rim: false });

  const finishFallbackArch = (
    <FestivalArch
      position={[gatePos.x, gatePos.y, gatePos.z]}
      rotationY={gateYaw + Math.PI}
      span={8.2}
      height={6.2}
      title="FINISH LINE · 27"
      subtitle="PASS THE BATON"
      primaryColor={STREET_PALETTE.raniPink}
      secondaryColor={STREET_PALETTE.mustard}
      accentColor={STREET_PALETTE.vermilion}
    />
  );

  return (
    <group>
      <Suspense fallback={finishFallbackArch}>
        <SriEshwarGatewayArch
          position={[gatePos.x, gatePos.y, gatePos.z]}
          rotationY={gateYaw + Math.PI}
          scale={9.4}
        />
      </Suspense>

      {/* Grand Festival Stage Pavilion facing back down the street toward the runners */}
      <group position={[stagePos.x, stagePos.y, stagePos.z]} rotation-y={stageYaw}>
        <mesh position={[0, 0.35, 0]} material={tealMat}>
          <boxGeometry args={[12.8, 0.7, 5.4]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position={[0, 0.76, 0.4]} material={goldMat}>
          <boxGeometry args={[11.0, 0.16, 4.4]} />
        </mesh>
        <mesh position={[0, 3.6, -1.9]} material={floralMat}>
          <boxGeometry args={[10.6, 5.6, 0.4]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position={[0, 6.65, -0.4]} material={goldMat}>
          <boxGeometry args={[11.8, 0.55, 4.4]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position={[0, 7.6, -0.4]} material={creamMat}>
          <sphereGeometry args={[1.6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
        <mesh position={[0, 5.2, -1.6]} material={stageSignMat}>
          <boxGeometry args={[7.4, 1.9, 0.2]} />
          <Outlines thickness={0.03} color={STREET_PALETTE.charcoal} />
        </mesh>
        <ToranBanner position={[0, 6.15, 1.5]} width={9.8} />

        {[-4.9, 4.9].map((x) => (
          <DecorativePillar
            key={x}
            position={[x, 0.7, 1.3]}
            height={5.7}
            accent={STREET_PALETTE.raniPink}
          />
        ))}
        <WallMuralPanel position={[-6.8, 2.5, 0.2]} rotationY={0} variant={0} width={3.2} height={1.8} />
        <WallMuralPanel position={[6.8, 2.5, 0.2]} rotationY={0} variant={1} width={3.2} height={1.8} />
      </group>

      {/* Neighbourhood buildings framing the finale festival plaza facing inward */}
      <StreetBuilding
        position={leftBldg.pos}
        rotationY={leftBldg.rotY}
        width={6.0}
        floors={2}
        styleVariant="heritage"
        wallColor={STREET_PALETTE.ochreWall}
        trimColor={STREET_PALETTE.cream}
        accentColor={STREET_PALETTE.raniPink}
        hasBougainvillea
        hasShop={false}
      />
      <StreetBuilding
        position={rightBldg.pos}
        rotationY={rightBldg.rotY}
        width={6.0}
        floors={2}
        styleVariant="traditional"
        wallColor={STREET_PALETTE.teal}
        trimColor={STREET_PALETTE.cream}
        accentColor={STREET_PALETTE.mustard}
        hasBougainvillea
        hasShop={false}
      />

      <group position={[trophyPos.x, trophyPos.y, trophyPos.z]}>
        <mesh material={tealMat} position-y={0.55}>
          <cylinderGeometry args={[1.2, 1.45, 1.1, 8]} />
          <Outlines thickness={0.035} color={STREET_PALETTE.charcoal} />
        </mesh>
        <group position-y={1.1}>
          <GoldenKalashTrophy />
        </group>
      </group>

      <FestivalConfettiBurst />
    </group>
  );
}

export default function FestivalLandmarks() {
  return (
    <group>
      <LandmarkStartEntrance />
      <LandmarkChaiCorner />
      <LandmarkMarketplace />
      <LandmarkFestivalCourtyard />
      <LandmarkCinemaSquare />
      <LandmarkFinaleStage />
    </group>
  );
}
