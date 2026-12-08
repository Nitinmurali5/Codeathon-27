"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Outlines, Trail, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  ENABLE_IMPORTED_CHARACTERS,
  HybridRunner,
  preloadSecondaryCharacters,
  type RunnerAnimDebugSnapshot,
} from "./HybridRunner";
import {
  CHAPTERS,
  PALETTE,
  PROGRESS_CURVE,
  clamp,
  sampleCurve,
  storyState,
} from "@/lib/storyState";
import type { AnimIsolationMode } from "./street/streetPlacement";
import {
  SQUAD_MEMBERS,
  computeSquadSnapshot,
  createRunnerTargets,
  sampleCinematicCamChannel,
  type RunnerFallbackLook as RunnerLook,
} from "./streetChoreography";
import { getCachedStandardMaterial } from "./textures/proceduralTextures";
import {
  TRACK_LENGTH,
  createTrackFrame,
  getGlowMaterial,
  getToonMaterial,
  sampleTrackFrame,
  seededRandom,
  trackShaderUniforms,
} from "./RelayTrack";

export interface RunnerRigHandle {
  root: THREE.Group;
  hand: THREE.Object3D;
  pose: {
    run: number;
    stride: number;
    cheer: number;
    wave: number;
    lift: number;
    look: number;
    headYaw?: number;
    headTilt?: number;
    greet?: number;
    hop?: number;
    reach?: number;
    hasBaton?: boolean;
    style?: number;
    snap?: boolean;
  };
  debug?: RunnerAnimDebugSnapshot;
}

export interface CharDebugEntry {
  name: string;
  visible: boolean;
  speedMps: number;
  rootYawDeg: number;
  anim?: RunnerAnimDebugSnapshot;
}

export interface CharAnomalyRecord {
  frame: number;
  p: number;
  chapter: string;
  name: string;
  reason: string;
  bodyUpY: number;
  bodyEulerDeg: [number, number, number];
  headEulerDeg: [number, number, number];
  weights: string;
  history: {
    frame: number;
    p: number;
    dt: number;
    mode: string;
    wIdle: number;
    wWalk: number;
    wSprint: number;
    wJump: number;
    bodyUpY: number;
    bodyEulerDeg: [number, number, number];
  }[];
}

export interface CharDebugReport {
  p: number;
  chapter: string;
  dtMs: number;
  scrollVel: number;
  animMode: AnimIsolationMode;
  debugCharFilter: string | null;
  entries: CharDebugEntry[];
  anomalies: CharAnomalyRecord[];
  batonDebug?: {
    fromIdx: number;
    toIdx: number;
    passT: number;
    batonPos: [number, number, number];
    fromRootPos: [number, number, number];
    fromHandPos: [number, number, number];
    handParentName: string;
  };
}

const EYE_POS = new THREE.Vector3(-0.31, -0.03, 0.95).normalize().multiplyScalar(0.415);
const EYE_YAW = Math.atan2(EYE_POS.x, EYE_POS.z);

function CelMesh({
  geo,
  mat,
  outline = true,
  ...props
}: {
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  outline?: boolean;
  position?: [number, number, number];
  scale?: [number, number, number];
  "position-y"?: number;
  "rotation-x"?: number;
}) {
  return (
    <mesh geometry={geo} material={mat} {...props}>
      {outline && <Outlines thickness={0.022} color={PALETTE.ink} />}
    </mesh>
  );
}

function RunnerHair({
  style,
  color,
}: {
  style: RunnerLook["hair"];
  color: string;
}) {
  const mat = getToonMaterial(color);
  const pieces = useMemo(() => {
    const out: {
      geo: THREE.BufferGeometry;
      pos: THREE.Vector3;
      quat: THREE.Quaternion;
      scale?: THREE.Vector3;
    }[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    if (style === "spiky") {
      const cone = new THREE.ConeGeometry(0.11, 1, 4);
      cone.translate(0, 0.5, 0);
      const spikes: [number, number, number][] = [
        [0, 1.35, 0.55],
        [0.9, 1, 0.5],
        [-0.9, 1, 0.5],
        [1.6, 0.55, 0.48],
        [-1.6, 0.55, 0.48],
        [2.3, 0.75, 0.46],
        [-2.3, 0.75, 0.46],
        [3.14, 0.9, 0.5],
        [2.8, 0.35, 0.4],
        [-2.8, 0.35, 0.4],
        [0.45, 1.25, 0.48],
        [-0.45, 1.25, 0.48],
      ];
      for (const [ry, rx, sy] of spikes) {
        const dir = new THREE.Vector3(
          Math.sin(ry) * Math.cos(rx),
          Math.sin(rx),
          Math.cos(ry) * Math.cos(rx) - 0.35
        ).normalize();
        out.push({
          geo: cone,
          pos: dir.clone().multiplyScalar(0.33),
          quat: new THREE.Quaternion().setFromUnitVectors(up, dir),
          scale: new THREE.Vector3(1, sy, 1),
        });
      }
    } else if (style === "bun") {
      out.push({
        geo: new THREE.SphereGeometry(0.43, 20, 12, 0, Math.PI * 2, 0, 1.25),
        pos: new THREE.Vector3(0, 0, -0.03),
        quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0, 0)),
      });
      out.push({
        geo: new THREE.SphereGeometry(0.17, 14, 10),
        pos: new THREE.Vector3(0, 0.38, -0.22),
        quat: new THREE.Quaternion(),
      });
    } else if (style === "cap") {
      out.push({
        geo: new THREE.SphereGeometry(0.43, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.1),
        pos: new THREE.Vector3(0, 0.04, 0),
        quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, 0, 0)),
      });
      out.push({
        geo: new THREE.CylinderGeometry(0.3, 0.3, 0.035, 20, 1, false, -Math.PI / 2, Math.PI),
        pos: new THREE.Vector3(0, 0.12, 0.3),
        quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0)),
        scale: new THREE.Vector3(1, 1, 0.9),
      });
    } else {
      const puff = new THREE.SphereGeometry(0.2, 12, 10);
      const puffs: [number, number, number][] = [
        [0, 0.36, 0],
        [0.24, 0.3, -0.05],
        [-0.24, 0.3, -0.05],
        [0.12, 0.3, -0.25],
        [-0.12, 0.3, -0.25],
        [0.3, 0.1, -0.18],
        [-0.3, 0.1, -0.18],
        [0, 0.2, -0.33],
        [0.16, 0.4, 0.14],
        [-0.16, 0.4, 0.14],
      ];
      for (const p of puffs) {
        out.push({
          geo: puff,
          pos: new THREE.Vector3(...p),
          quat: new THREE.Quaternion(),
        });
      }
    }

    return out;
  }, [style]);

  useEffect(() => {
    return () => {
      const unique = new Set(pieces.map((p) => p.geo));
      unique.forEach((g) => g.dispose());
    };
  }, [pieces]);

  return (
    <>
      {pieces.map((piece, idx) => (
        <mesh
          key={idx}
          geometry={piece.geo}
          material={mat}
          position={piece.pos}
          quaternion={piece.quat}
          scale={piece.scale ?? [1, 1, 1]}
        >
          <Outlines thickness={0.022} color={PALETTE.ink} />
        </mesh>
      ))}
    </>
  );
}

function ProceduralRunner({
  look,
  rigRef,
}: {
  look: RunnerLook;
  rigRef: MutableRefObject<RunnerRigHandle | null>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const armRRef = useRef<THREE.Group>(null);
  const armLRef = useRef<THREE.Group>(null);
  const foreRRef = useRef<THREE.Group>(null);
  const foreLRef = useRef<THREE.Group>(null);
  const thighRRef = useRef<THREE.Group>(null);
  const thighLRef = useRef<THREE.Group>(null);
  const shinRRef = useRef<THREE.Group>(null);
  const shinLRef = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const handRef = useRef<THREE.Object3D>(null);

  const geos = useMemo(() => {
    const limb = (r: number, len: number) => {
      const g = new THREE.CapsuleGeometry(r, len, 4, 12);
      g.translate(0, -len / 2 - 0.4 * r, 0);
      return g;
    };
    const cape = new THREE.PlaneGeometry(1, 1, 6, 10);
    const capeBase = Float32Array.from(cape.attributes.position.array);

    const eyeShape = new THREE.Shape();
    eyeShape.moveTo(-0.215, 0.07);
    eyeShape.lineTo(-0.035, -0.015);
    eyeShape.quadraticCurveTo(-0.03, -0.075, -0.075, -0.085);
    eyeShape.lineTo(-0.175, -0.07);
    eyeShape.quadraticCurveTo(-0.225, -0.05, -0.215, 0.07);
    const eye = new THREE.ShapeGeometry(eyeShape, 6);
    eye.translate(0.125, 0, 0);

    return {
      torso: new THREE.CapsuleGeometry(0.27, 0.34, 4, 14),
      head: new THREE.SphereGeometry(0.4, 28, 20),
      scarf: new THREE.TorusGeometry(0.2, 0.075, 8, 20),
      upper: limb(0.085, 0.24),
      fore: limb(0.08, 0.2),
      hand: new THREE.SphereGeometry(0.105, 12, 10),
      thigh: limb(0.11, 0.22),
      shin: limb(0.1, 0.22),
      foot: new THREE.SphereGeometry(0.12, 12, 10),
      eye,
      cape,
      capeBase,
      shadow: new THREE.CircleGeometry(0.6, 24),
    };
  }, []);

  const shadowMat = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(10,2,6,0.55)");
    grad.addColorStop(0.6, "rgba(10,2,6,0.25)");
    grad.addColorStop(1, "rgba(10,2,6,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  }, []);

  const suitMat = getToonMaterial(look.suit);
  const capeMat = getToonMaterial(look.cape, { side: THREE.DoubleSide });
  const eyeMat = getGlowMaterial(look.eye ?? "#ffffff", look.eye ? 1 : 2.6);

  const seed = look.suit.charCodeAt(1) * 31 + look.hair.length;
  const animState = useRef({
    phase: seededRandom(seed)() * 6,
    run: 0,
    cheer: 0,
    wave: 0,
    look: 0,
    blink: 2 + seededRandom(seed + 1)() * 3,
    lastStep: 0,
    wind: 0,
  });

  useEffect(() => {
    return () => {
      geos.torso.dispose();
      geos.head.dispose();
      geos.scarf.dispose();
      geos.upper.dispose();
      geos.fore.dispose();
      geos.hand.dispose();
      geos.thigh.dispose();
      geos.shin.dispose();
      geos.foot.dispose();
      geos.eye.dispose();
      geos.cape.dispose();
      geos.shadow.dispose();
      shadowMat.map?.dispose();
      shadowMat.dispose();
    };
  }, [geos, shadowMat]);

  useFrame(({ clock }, delta) => {
    if (rootRef.current && handRef.current && rigRef.current?.root !== rootRef.current) {
      rigRef.current = {
        root: rootRef.current,
        hand: handRef.current,
        pose: { run: 0, stride: 0, cheer: 0, wave: 0, lift: 0, look: 1 },
      };
    }

    const rig = rigRef.current;
    if (
      !rig ||
      !bodyRef.current ||
      !torsoRef.current ||
      !headRef.current ||
      !eyesRef.current ||
      !armRRef.current ||
      !armLRef.current ||
      !foreRRef.current ||
      !foreLRef.current ||
      !thighRRef.current ||
      !thighLRef.current ||
      !shinRRef.current ||
      !shinLRef.current
    )
      return;

    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const st = animState.current;
    const pose = rig.pose;
    const damp = 1 - Math.exp(-6 * dt);

    st.run += (pose.run - st.run) * damp;
    st.cheer += (pose.cheer - st.cheer) * damp;
    st.wave += (pose.wave - st.wave) * damp;
    st.look += (pose.look - st.look) * damp;
    st.wind += (pose.run - st.wind) * (1 - Math.exp(-2 * dt));
    st.phase += 3.3 * pose.stride + 0.4 * dt * st.cheer * 8;

    const ph = st.phase;
    const run = st.run;
    const idleWeight = 1 - Math.max(run, st.cheer);
    const stepIdx = Math.floor(ph / Math.PI);
    if (stepIdx !== st.lastStep) {
      st.lastStep = stepIdx;
      if (run > 0.4) storyState.steps++;
    }

    const breath = 0.012 * Math.sin(2.2 * t);
    const cheerHop = st.cheer * Math.abs(Math.sin(6.5 * t)) * 0.35;

    bodyRef.current.position.y =
      0.84 + 0.09 * Math.abs(Math.sin(ph)) * run - 0.05 * run + breath * idleWeight + cheerHop + pose.lift;
    bodyRef.current.rotation.y = 0.18 * Math.sin(ph) * run;

    torsoRef.current.rotation.x = 0.28 * run - 0.08 * st.cheer;
    torsoRef.current.rotation.z = 0.05 * Math.sin(ph) * run;

    const ptrYaw = 0.7 * storyState.pointer.x * st.look * (1 - 0.8 * run);
    const ptrPitch = 0.35 * storyState.pointer.y * st.look * (1 - 0.8 * run);
    headRef.current.rotation.y += (ptrYaw - 0.15 * Math.sin(ph) * run - headRef.current.rotation.y) * damp;
    headRef.current.rotation.x += (-ptrPitch - 0.18 * run - 0.2 * st.cheer - headRef.current.rotation.x) * damp;
    headRef.current.position.y = 1.06 + 0.015 * Math.sin(2 * ph) * run;

    st.blink -= dt;
    const eyeScale = st.blink < 0.12 ? 0.1 : 1;
    if (st.blink < 0) st.blink = 2 + ((7.31 * t) % 1) * 4;
    eyesRef.current.scale.y += (eyeScale - eyesRef.current.scale.y) * 0.6;

    const legSwing = 0.95 * run;
    thighRRef.current.rotation.x = -Math.sin(ph) * legSwing - 0.25 * st.cheer * Math.abs(Math.sin(6.5 * t));
    thighLRef.current.rotation.x = Math.sin(ph) * legSwing - 0.25 * st.cheer * Math.abs(Math.sin(6.5 * t));
    shinRRef.current.rotation.x =
      run * (0.2 + 1.35 * Math.max(0, Math.cos(ph))) + 0.4 * st.cheer * Math.abs(Math.sin(6.5 * t));
    shinLRef.current.rotation.x =
      run * (0.2 + 1.35 * Math.max(0, -Math.cos(ph))) + 0.4 * st.cheer * Math.abs(Math.sin(6.5 * t));

    const cheerArm = -2.75 + 0.15 * Math.sin(6.5 * t);
    armRRef.current.rotation.x = Math.sin(ph) * run * (1 - st.cheer) + cheerArm * st.cheer;
    armRRef.current.rotation.z = 0.14 * idleWeight + 0.25 * st.cheer + 0.05 * run;

    armLRef.current.rotation.x =
      -Math.sin(ph) * run * (1 - st.cheer) * (1 - st.wave) + (cheerArm * st.cheer - 2.6 * st.wave);
    armLRef.current.rotation.z =
      -0.14 * idleWeight - 0.25 * st.cheer - 0.05 * run - st.wave * (0.45 + 0.35 * Math.sin(9 * t));

    foreRRef.current.rotation.x = -0.25 * idleWeight - 1.3 * run - 0.2 * st.cheer;
    foreLRef.current.rotation.x =
      -0.25 * idleWeight - 1.3 * run * (1 - st.wave) - 0.2 * st.cheer - 0.3 * st.wave;

    const capePos = geos.cape.attributes.position as THREE.BufferAttribute;
    const capeBase = geos.capeBase;
    const baseAngle = 0.2 + 1.05 * st.wind + 0.25 * st.cheer;
    for (let i = 0; i < capePos.count; i++) {
      const bx = capeBase[i * 3];
      const by = 0.5 - capeBase[i * 3 + 1];
      const width = 0.42 + 0.42 * by;
      const flutter =
        Math.sin(t * (4 + 8 * st.wind) - 5 * by + 3 * bx) * (0.05 + 0.14 * st.wind) * by;
      const ang = baseAngle * (0.6 + 0.6 * by) + flutter;
      const len = 1.02 * by;
      capePos.setXYZ(
        i,
        bx * width + 0.03 * Math.sin(3 * t + 4 * by) * by,
        -Math.cos(ang) * len,
        -Math.sin(ang) * len - 0.05 * by
      );
    }
    capePos.needsUpdate = true;
    geos.cape.computeVertexNormals();

    if (shadowRef.current) {
      const s = 1 / (1 + 1.6 * Math.max(bodyRef.current.position.y - 0.84, 0));
      shadowRef.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={rootRef}>
      <mesh
        ref={shadowRef}
        geometry={geos.shadow}
        material={shadowMat}
        rotation-x={-Math.PI / 2}
        position-y={0.03}
        renderOrder={1}
      />
      <group ref={bodyRef} position-y={0.84}>
        <group ref={thighRRef} position={[0.14, 0.02, 0]}>
          <CelMesh geo={geos.thigh} mat={suitMat} />
          <group ref={shinRRef} position-y={-0.42}>
            <CelMesh geo={geos.shin} mat={suitMat} />
            <CelMesh geo={geos.foot} mat={suitMat} position={[0, -0.39, 0.06]} scale={[1, 0.7, 1.45]} />
          </group>
        </group>

        <group ref={thighLRef} position={[-0.14, 0.02, 0]}>
          <CelMesh geo={geos.thigh} mat={suitMat} />
          <group ref={shinLRef} position-y={-0.42}>
            <CelMesh geo={geos.shin} mat={suitMat} />
            <CelMesh geo={geos.foot} mat={suitMat} position={[0, -0.39, 0.06]} scale={[1, 0.7, 1.45]} />
          </group>
        </group>

        <group ref={torsoRef}>
          <CelMesh geo={geos.torso} mat={suitMat} position-y={0.36} scale={[1, 1, 0.86]} />
          <CelMesh
            geo={geos.scarf}
            mat={capeMat}
            position-y={0.69}
            rotation-x={Math.PI / 2 + 0.15}
            scale={[1.15, 1, 1]}
          />
          <mesh ref={capeRef} geometry={geos.cape} material={capeMat} position={[0, 0.7, -0.2]} />

          <group ref={armRRef} position={[0.36, 0.6, 0]}>
            <CelMesh geo={geos.upper} mat={suitMat} />
            <group ref={foreRRef} position-y={-0.36}>
              <CelMesh geo={geos.fore} mat={suitMat} />
              <CelMesh geo={geos.hand} mat={suitMat} position-y={-0.34} />
              <object3D ref={handRef} position={[0, -0.36, 0.04]} />
            </group>
          </group>

          <group ref={armLRef} position={[-0.36, 0.6, 0]}>
            <CelMesh geo={geos.upper} mat={suitMat} />
            <group ref={foreLRef} position-y={-0.36}>
              <CelMesh geo={geos.fore} mat={suitMat} />
              <CelMesh geo={geos.hand} mat={suitMat} position-y={-0.34} />
            </group>
          </group>

          <group ref={headRef} position-y={1.06}>
            <CelMesh geo={geos.head} mat={suitMat} />
            <group ref={eyesRef} position={[0, -0.02, 0]}>
              <mesh
                geometry={geos.eye}
                material={eyeMat}
                position={[EYE_POS.x, EYE_POS.y, EYE_POS.z]}
                rotation={[0.03, EYE_YAW, 0]}
              />
              <mesh
                geometry={geos.eye}
                material={eyeMat}
                position={[-EYE_POS.x, EYE_POS.y, EYE_POS.z]}
                rotation={[0.03, -EYE_YAW, 0]}
                scale={[-1, 1, 1]}
              />
            </group>
            <RunnerHair style={look.hair} color={look.hairColor ?? PALETTE.ink} />
          </group>
        </group>
      </group>
    </group>
  );
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

const vecA = new THREE.Vector3();
const vecB = new THREE.Vector3();
const quatA = new THREE.Quaternion();
const quatB = new THREE.Quaternion();
const runnerFrame = createTrackFrame();
const runnerTargets = createRunnerTargets();

const RING_BUFFER_SIZE = 90;

export default function RelayRunners({
  qualityTier = "high",
  animMode = "hybrid",
  debugCharFilter = null,
  onCharDebug,
}: {
  qualityTier?: "high" | "low";
  animMode?: AnimIsolationMode;
  debugCharFilter?: string | null;
  onCharDebug?: (report: CharDebugReport) => void;
} = {}) {
  const rig0 = useRef<RunnerRigHandle | null>(null);
  const rig1 = useRef<RunnerRigHandle | null>(null);
  const rig2 = useRef<RunnerRigHandle | null>(null);
  const rig3 = useRef<RunnerRigHandle | null>(null);
  const rig4 = useRef<RunnerRigHandle | null>(null);
  const rigRefs = useMemo(() => [rig0, rig1, rig2, rig3, rig4], []);

  const batonRef = useRef<THREE.Group>(null);
  const batonLightRef = useRef<THREE.PointLight>(null);

  const batonBodyMat = useMemo(
    () =>
      getCachedStandardMaterial(
        "relay:batonBodyMat",
        () => new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETTE.sun), toneMapped: false })
      ) as THREE.MeshBasicMaterial,
    []
  );
  const batonCapMat = useMemo(
    () =>
      getCachedStandardMaterial(
        "relay:batonCapMat",
        () => new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETTE.cream), toneMapped: false })
      ) as THREE.MeshBasicMaterial,
    []
  );
  const trailColor = useMemo(() => new THREE.Color(PALETTE.sun).multiplyScalar(2.2), []);
  const [secondaryMounted, setSecondaryMounted] = useState(
    () => !ENABLE_IMPORTED_CHARACTERS || storyState.target > 0.05
  );

  useEffect(() => {
    if (secondaryMounted || !ENABLE_IMPORTED_CHARACTERS) return;
    const t = window.setTimeout(() => {
      preloadSecondaryCharacters();
      setSecondaryMounted(true);
    }, 600);
    return () => window.clearTimeout(t);
  }, [secondaryMounted]);

  const { camera, size } = useThree();
  const camState = useRef({
    pos: new THREE.Vector3(3.6, 3.5, 15.8),
    look: new THREE.Vector3(-0.3, 2.3, -1.5),
    fwd: -7.8,
    up: 3.5,
    right: 3.6,
    lookFwd: 9.5,
    lookUp: 2.3,
    lookRight: -0.3,
    init: false,
    liftKey: -1,
  });
  const runnerState = useRef({
    u: SQUAD_MEMBERS.map((m) => m.waitU),
    yaw: SQUAD_MEMBERS.map(() => 0),
    lane: SQUAD_MEMBERS.map((m) => m.waitLane),
    groundY: SQUAD_MEMBERS.map((m): number => (Math.abs(m.waitLane) >= 3.22 ? 0.16 : 0)),
    scrollVel: 0,
    debugAcc: 0,
    frameCount: 0,
    lastP: 0,
    init: false,
    dt: 1 / 60,
    batonFromIdx: 0,
    batonToIdx: 0,
    batonPassT: 0,
    batonGlow: 0,
    shouldSnapRigs: true,
    speeds: SQUAD_MEMBERS.map(() => 0),
  });
  const ringRef = useRef<{
    history: CharAnomalyRecord["history"][];
    anomalies: CharAnomalyRecord[];
  }>({
    history: SQUAD_MEMBERS.map(() => []),
    anomalies: [],
  });

  useEffect(() => {
    return () => {
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.clearViewOffset();
      }
    };
  }, [camera]);

  // Phase 1 (priority -2): compute deterministic scroll targets and update root poses BEFORE HybridRunner (-1)
  useFrame((_, delta) => {
    const dt = Math.max(Math.min(delta, 0.05), 0.0001);
    let snapped = false;
    if (storyState.snap) {
      storyState.p = storyState.target;
      camState.current.init = false;
      runnerState.current.init = false;
      storyState.snap = false;
      snapped = true;
    }
    if (storyState.reduced || snapped) {
      storyState.p = storyState.target;
    } else {
      storyState.p += (storyState.target - storyState.p) * (1 - Math.exp(-3.4 * dt));
      if (Math.abs(storyState.target - storyState.p) < 1e-5) {
        storyState.p = storyState.target;
      }
    }

    const p = storyState.p;
    if (!secondaryMounted && (p > 0.05 || storyState.target > 0.05)) {
      preloadSecondaryCharacters();
      setSecondaryMounted(true);
    }
    const h = sampleCurve(PROGRESS_CURVE, p);
    trackShaderUniforms.uLit.value = h;

    const now = performance.now() / 1000;
    const { batonFromIdx, batonToIdx, batonPassT, batonGlow } = computeSquadSnapshot(
      p,
      h,
      runnerTargets
    );
    const shouldSnapRigs = !runnerState.current.init || snapped || storyState.reduced;
    runnerState.current.init = true;
    runnerState.current.dt = dt;
    runnerState.current.batonFromIdx = batonFromIdx;
    runnerState.current.batonToIdx = batonToIdx;
    runnerState.current.batonPassT = batonPassT;
    runnerState.current.batonGlow = batonGlow;
    runnerState.current.shouldSnapRigs = shouldSnapRigs;
    runnerState.current.frameCount += 1;

    if (shouldSnapRigs) {
      runnerState.current.scrollVel = 0;
    } else {
      const rawVel = Math.abs(p - runnerState.current.lastP) / dt;
      runnerState.current.scrollVel +=
        (rawVel - runnerState.current.scrollVel) * (1 - Math.exp(-10 * dt));
    }
    runnerState.current.lastP = p;
    const effectiveVel =
      runnerState.current.scrollVel < 0.004 ? 0 : runnerState.current.scrollVel;
    const scrollMotion = clamp(effectiveVel * 12, 0, 1);

    for (let i = 0; i < SQUAD_MEMBERS.length; i++) {
      const rig = rigRefs[i].current;
      if (!rig) continue;

      const tgt = runnerTargets[i];
      const matchesFilter = !debugCharFilter || SQUAD_MEMBERS[i].id === debugCharFilter;
      rig.root.visible = tgt.visible && matchesFilter;

      const prevU = runnerState.current.u[i];
      const u = shouldSnapRigs
        ? tgt.u
        : prevU + (tgt.u - prevU) * (1 - Math.exp(-10 * dt));
      runnerState.current.u[i] = u;

      const dist = shouldSnapRigs ? 0 : Math.abs(u - prevU) * TRACK_LENGTH;
      const speed = shouldSnapRigs ? 0 : dist / dt;
      runnerState.current.speeds[i] = speed;
      const rawMotion = Math.max(clamp((speed - 0.18) / 1.5), scrollMotion * 0.85);
      const motionAlpha = rawMotion < 0.04 ? 0 : rawMotion;
      const runAmt = tgt.gaitCap * motionAlpha * (1 - tgt.cheer);

      sampleTrackFrame(u, runnerFrame);
      const fwdYaw = Math.atan2(runnerFrame.fwd.x, runnerFrame.fwd.z);
      const targetYaw = fwdYaw + tgt.yawOffset;

      if (shouldSnapRigs) {
        runnerState.current.yaw[i] = targetYaw;
        runnerState.current.lane[i] = tgt.lane;
        runnerState.current.groundY[i] = tgt.groundY;
      } else {
        runnerState.current.yaw[i] = lerpAngle(
          runnerState.current.yaw[i],
          targetYaw,
          1 - Math.exp(-7.5 * dt)
        );
        runnerState.current.lane[i] +=
          (tgt.lane - runnerState.current.lane[i]) * (1 - Math.exp(-6.5 * dt));
        runnerState.current.groundY[i] +=
          (tgt.groundY - runnerState.current.groundY[i]) * (1 - Math.exp(-8 * dt));
      }

      let jumpY = 0;
      if (i === 0) {
        const jt = (now - storyState.jumpAt) / 0.62;
        if (jt >= 0 && jt <= 1) jumpY = 3 * jt * (1 - jt);
      }

      rig.root.position
        .copy(runnerFrame.pos)
        .addScaledVector(runnerFrame.right, runnerState.current.lane[i]);
      rig.root.position.y += runnerState.current.groundY[i] + jumpY;
      rig.root.rotation.y = runnerState.current.yaw[i];

      rig.pose.run = runAmt;
      rig.pose.stride = dist;
      rig.pose.cheer = tgt.cheer;
      rig.pose.wave = tgt.wave;
      rig.pose.lift = ENABLE_IMPORTED_CHARACTERS ? jumpY : 0;
      rig.pose.look = tgt.look;
      rig.pose.headYaw = tgt.headYaw;
      rig.pose.headTilt = tgt.headTilt;
      rig.pose.greet = tgt.greet;
      rig.pose.hop = tgt.hop;
      rig.pose.reach = tgt.reach;
      rig.pose.hasBaton = batonPassT > 0.45 ? i === batonToIdx : i === batonFromIdx;
      rig.pose.style = SQUAD_MEMBERS[i].styleIndex;
      rig.pose.snap = shouldSnapRigs;
    }
  }, -2);

  // Phase 2 (priority 0): after HybridRunner (-1) updates skeletons, sync baton, camera, & debug telemetry
  useFrame(() => {
    const dt = runnerState.current.dt;
    const p = storyState.p;
    if (!secondaryMounted && (p > 0.05 || storyState.target > 0.05)) {
      preloadSecondaryCharacters();
      setSecondaryMounted(true);
    }
    const h = sampleCurve(PROGRESS_CURVE, p);
    const now = performance.now() / 1000;
    const batonFromIdx = runnerState.current.batonFromIdx;
    const batonToIdx = runnerState.current.batonToIdx;
    const batonPassT = runnerState.current.batonPassT;
    const batonGlow = runnerState.current.batonGlow;
    const effectiveVel =
      runnerState.current.scrollVel < 0.004 ? 0 : runnerState.current.scrollVel;

    if (onCharDebug) {
      const activeChapter =
        CHAPTERS.find((c) => p >= c.from && p < c.to)?.name ?? CHAPTERS[0].name;

      // Record bounded diagnostic ring buffer & anomaly log ONLY when ?debugChars=1 is enabled
      for (let i = 0; i < SQUAD_MEMBERS.length; i++) {
        const rig = rigRefs[i].current;
        const dbg = rig?.debug;
        if (!rig || !rig.root.visible || !dbg) continue;

        const buf = ringRef.current.history[i];
        buf.push({
          frame: runnerState.current.frameCount,
          p,
          dt: dbg.dt,
          mode: dbg.mode,
          wIdle: dbg.wIdle,
          wWalk: dbg.wWalk,
          wSprint: dbg.wSprint,
          wJump: dbg.wJump,
          bodyUpY: dbg.bodyUpY,
          bodyEulerDeg: [...dbg.bodyEulerDeg] as [number, number, number],
        });
        if (buf.length > RING_BUFFER_SIZE) buf.shift();

        if (dbg.invalidTransform || !dbg.running) {
          const reason = !dbg.running && animMode !== "rest" && animMode !== "procedural"
            ? "mixer_not_running"
            : dbg.nonNormQuat
              ? "non_norm_quat"
              : dbg.scaleDev > 0.05
                ? "scale_dev"
                : dbg.bodyUpY < 0.72
                  ? "excessive_tilt"
                  : "non_finite_root";
          const last = ringRef.current.anomalies[ringRef.current.anomalies.length - 1];
          if (!last || last.name !== SQUAD_MEMBERS[i].name || runnerState.current.frameCount - last.frame > 12) {
            ringRef.current.anomalies.push({
              frame: runnerState.current.frameCount,
              p,
              chapter: activeChapter,
              name: SQUAD_MEMBERS[i].name,
              reason,
              bodyUpY: dbg.bodyUpY,
              bodyEulerDeg: [...dbg.bodyEulerDeg] as [number, number, number],
              headEulerDeg: [...dbg.headEulerDeg] as [number, number, number],
              weights: `I:${dbg.wIdle.toFixed(2)} W:${dbg.wWalk.toFixed(2)} S:${dbg.wSprint.toFixed(2)} J:${dbg.wJump.toFixed(2)}`,
              history: buf.slice(-15),
            });
            if (ringRef.current.anomalies.length > 24) {
              ringRef.current.anomalies.shift();
            }
          }
        }
      }

      runnerState.current.debugAcc += dt;
      if (runnerState.current.debugAcc >= 0.12) {
        runnerState.current.debugAcc = 0;
        const rdbgFrom = rigRefs[batonFromIdx]?.current ?? rigRefs[0].current;
        const dbgHandPos = new THREE.Vector3();
        if (rdbgFrom) {
          rdbgFrom.root.updateMatrixWorld(true);
          rdbgFrom.hand.getWorldPosition(dbgHandPos);
        }
        const report: CharDebugReport = {
          p,
          chapter: activeChapter,
          dtMs: Math.round(dt * 10000) / 10,
          scrollVel: effectiveVel,
          animMode,
          debugCharFilter,
          entries: SQUAD_MEMBERS.map((m, i) => {
            const rig = rigRefs[i].current;
            return {
              name: m.name,
              visible: Boolean(rig?.root.visible),
              speedMps: runnerState.current.speeds[i],
              rootYawDeg: Math.round(((runnerState.current.yaw[i] * 180) / Math.PI) * 10) / 10,
              anim: rig?.debug ? { ...rig.debug } : undefined,
            };
          }),
          anomalies: [...ringRef.current.anomalies],
          batonDebug: {
            fromIdx: batonFromIdx,
            toIdx: batonToIdx,
            passT: Math.round(batonPassT * 1000) / 1000,
            batonPos: batonRef.current
              ? ([
                  Math.round(batonRef.current.position.x * 1000) / 1000,
                  Math.round(batonRef.current.position.y * 1000) / 1000,
                  Math.round(batonRef.current.position.z * 1000) / 1000,
                ] as [number, number, number])
              : [0, 0, 0],
            fromRootPos: rdbgFrom
              ? ([
                  Math.round(rdbgFrom.root.position.x * 1000) / 1000,
                  Math.round(rdbgFrom.root.position.y * 1000) / 1000,
                  Math.round(rdbgFrom.root.position.z * 1000) / 1000,
                ] as [number, number, number])
              : [0, 0, 0],
            fromHandPos: [
              Math.round(dbgHandPos.x * 1000) / 1000,
              Math.round(dbgHandPos.y * 1000) / 1000,
              Math.round(dbgHandPos.z * 1000) / 1000,
            ],
            handParentName: rdbgFrom?.hand.parent?.name ?? "none",
          },
        };
        onCharDebug(report);
        if (typeof window !== "undefined") {
          (window as unknown as Record<string, unknown>).__CODEATHON_ANIM_DEBUG__ = report;
        }
      }
    }

    const rFrom = rigRefs[batonFromIdx]?.current ?? rigRefs[0].current;
    const rTo = rigRefs[batonToIdx]?.current ?? rFrom;
    if (rFrom && rTo && batonRef.current) {
      rFrom.root.updateMatrixWorld(true);
      rTo.root.updateMatrixWorld(true);
      rFrom.hand.getWorldPosition(vecA);
      rTo.hand.getWorldPosition(vecB);
      rFrom.hand.getWorldQuaternion(quatA);
      rTo.hand.getWorldQuaternion(quatB);

      batonRef.current.position.lerpVectors(vecA, vecB, batonPassT);
      batonRef.current.position.y += 0.28 * Math.sin(batonPassT * Math.PI);
      batonRef.current.quaternion.slerpQuaternions(quatA, quatB, batonPassT);
      storyState.baton.copy(batonRef.current.position);

      const pulse = 1 + 0.08 * Math.sin(6 * now) * batonGlow;
      batonBodyMat.color.set(PALETTE.sun).multiplyScalar((0.35 + 3.2 * batonGlow) * pulse);
      if (batonLightRef.current) {
        batonLightRef.current.intensity = (1.2 + 9 * batonGlow) * pulse;
      }
    }

    sampleTrackFrame(h, runnerFrame);
    storyState.focus.copy(runnerFrame.pos);

    const narrow = size.width < 820 || size.width / size.height < 0.85;
    const distScale = narrow ? 1.12 : 1;
    const targetFwd = sampleCinematicCamChannel(p, 1) * distScale;
    const targetUp =
      sampleCinematicCamChannel(p, 2) * (narrow ? 1.15 : 1) + 0.25 * storyState.pointer.y;
    const targetRight =
      sampleCinematicCamChannel(p, 3) * (narrow ? 0.9 : 1) - 0.45 * storyState.pointer.x;
    const targetLookFwd = sampleCinematicCamChannel(p, 4);
    const targetLookUp = sampleCinematicCamChannel(p, 5);
    const targetLookRight = sampleCinematicCamChannel(p, 6) * (narrow ? 0.25 : 1);

    const camAlpha = !camState.current.init || storyState.reduced ? 1 : 1 - Math.exp(-5.2 * dt);
    camState.current.fwd += (targetFwd - camState.current.fwd) * camAlpha;
    camState.current.up += (targetUp - camState.current.up) * camAlpha;
    camState.current.right += (targetRight - camState.current.right) * camAlpha;
    camState.current.lookFwd += (targetLookFwd - camState.current.lookFwd) * camAlpha;
    camState.current.lookUp += (targetLookUp - camState.current.lookUp) * camAlpha;
    camState.current.lookRight += (targetLookRight - camState.current.lookRight) * camAlpha;
    camState.current.init = true;

    vecA
      .copy(runnerFrame.pos)
      .addScaledVector(runnerFrame.fwd, camState.current.fwd)
      .addScaledVector(runnerFrame.up, camState.current.up)
      .addScaledVector(runnerFrame.right, camState.current.right);

    vecB
      .copy(runnerFrame.pos)
      .addScaledVector(runnerFrame.fwd, camState.current.lookFwd)
      .addScaledVector(runnerFrame.up, camState.current.lookUp)
      .addScaledVector(runnerFrame.right, camState.current.lookRight);

    camState.current.pos.copy(vecA);
    camState.current.look.copy(vecB);
    camera.position.copy(vecA);
    camera.lookAt(vecB);

    if (camera instanceof THREE.PerspectiveCamera) {
      const yOffset = narrow ? Math.round(0.14 * size.height) : 0;
      const liftKey = yOffset * 100000 + size.width;
      if (liftKey !== camState.current.liftKey) {
        camState.current.liftKey = liftKey;
        if (yOffset) {
          camera.setViewOffset(size.width, size.height, 0, yOffset, size.width, size.height);
        } else {
          camera.clearViewOffset();
        }
      }

      const targetFov = sampleCinematicCamChannel(p, 7) + (narrow ? 11 : 0);
      if (Math.abs(camera.fov - targetFov) > 0.01) {
        camera.fov += (targetFov - camera.fov) * camAlpha;
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <>
      {SQUAD_MEMBERS.map((runner, idx) =>
        ENABLE_IMPORTED_CHARACTERS && (idx === 0 || secondaryMounted) ? (
          <Suspense
            key={runner.id}
            fallback={<ProceduralRunner look={runner.look} rigRef={rigRefs[idx]} />}
          >
            <HybridRunner
              characterId={runner.id}
              rigRef={rigRefs[idx]}
              qualityTier={qualityTier}
              animMode={animMode}
            />
          </Suspense>
        ) : (
          <ProceduralRunner
            key={runner.id}
            look={runner.look}
            rigRef={rigRefs[idx]}
          />
        )
      )}

      <group ref={batonRef}>
        <Trail
          width={0.32}
          length={2.6}
          decay={2.0}
          color={trailColor}
          attenuation={(w) => w * w}
        >
          <mesh material={batonBodyMat}>
            <cylinderGeometry args={[0.044, 0.044, 0.42, 12]} />
          </mesh>
        </Trail>
        <mesh material={batonCapMat} position-y={0.215}>
          <sphereGeometry args={[0.048, 10, 8]} />
        </mesh>
        <mesh material={batonCapMat} position-y={-0.215}>
          <sphereGeometry args={[0.048, 10, 8]} />
        </mesh>
        <pointLight
          ref={batonLightRef}
          color={PALETTE.sun}
          distance={8}
          decay={1.6}
          intensity={2}
        />
      </group>
    </>
  );
}
