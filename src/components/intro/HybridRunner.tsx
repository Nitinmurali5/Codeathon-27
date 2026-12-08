"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PALETTE, storyState } from "@/lib/storyState";
import { getToonGradient, getToonMaterial, seededRandom } from "./RelayTrack";
import { getCachedStandardMaterial } from "./textures/proceduralTextures";
import { getCachedStreetGeometry } from "./street/streetGeometry";
import { gfxPolish } from "./street/streetEnvironmentAnim";
import type { AnimIsolationMode } from "./street/streetPlacement";

/** Master rollback switch: set to false to revert immediately to ProceduralRunner */
export const ENABLE_IMPORTED_CHARACTERS = true;

export type CharacterId = "arjun" | "meera" | "karthik" | "rahul" | "nandini";

export type RunnerLocomotionMode = "idle" | "walk" | "sprint";

export interface RunnerAnimDebugSnapshot {
  mode: RunnerLocomotionMode;
  animMode: AnimIsolationMode;
  wIdle: number;
  wWalk: number;
  wSprint: number;
  wJump: number;
  jumpTime: number;
  wave: number;
  greet: number;
  hop: number;
  reach: number;
  cheer: number;
  dt: number;
  bodyUpY: number;
  bodyEulerDeg: [number, number, number];
  headEulerDeg: [number, number, number];
  handLEulerDeg: [number, number, number];
  handREulerDeg: [number, number, number];
  footLEulerDeg: [number, number, number];
  scaleDev: number;
  nonNormQuat: boolean;
  running: boolean;
  invalidTransform: boolean;
}

export interface HybridRunnerRigHandle {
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

export const HYBRID_CHARACTER_URLS: Record<CharacterId, string> = {
  arjun: "/models/characters/arjun.glb",
  meera: "/models/characters/meera.glb",
  karthik: "/models/characters/karthik.glb",
  rahul: "/models/characters/rahul.glb",
  nandini: "/models/characters/nandini.glb",
};

if (ENABLE_IMPORTED_CHARACTERS) {
  // Prioritize Chapter 1 hero immediately; stage Ch2+ squad GLBs cleanly after first paint
  useGLTF.preload(HYBRID_CHARACTER_URLS.arjun);
}

export function preloadSecondaryCharacters(): void {
  if (!ENABLE_IMPORTED_CHARACTERS) return;
  useGLTF.preload(HYBRID_CHARACTER_URLS.meera);
  useGLTF.preload(HYBRID_CHARACTER_URLS.karthik);
  useGLTF.preload(HYBRID_CHARACTER_URLS.rahul);
  useGLTF.preload(HYBRID_CHARACTER_URLS.nandini);
}

const scratchEuler = new THREE.Euler();
const scratchQuat = new THREE.Quaternion();
const scratchQWave = new THREE.Quaternion();
const scratchQReach = new THREE.Quaternion();
const scratchQCheer = new THREE.Quaternion();
const scratchQTargetL = new THREE.Quaternion();
const scratchQTargetR = new THREE.Quaternion();
const scratchPosTarget = new THREE.Vector3();
const scratchDbgEuler = new THREE.Euler();
const scratchWorldQ = new THREE.Quaternion();
const scratchWorldUp = new THREE.Vector3();

const cheerPosL = new THREE.Vector3(-0.0046, 0.0048, 0.0008);
const cheerPosR = new THREE.Vector3(0.0046, 0.0048, 0.0008);
const wavePosL = new THREE.Vector3(-0.0048, 0.0038, 0.0012);
const greetPosL = new THREE.Vector3(-0.0045, 0.0034, 0.0016);
const carryPosR = new THREE.Vector3(0.0055, 0.0014, 0.0018);
const reachPosR = new THREE.Vector3(0.0042, 0.0018, 0.0042);

const RAD_TO_DEG = 180 / Math.PI;

/** Resolves both GLTFLoader-sanitized node names (HandL, Cube001) and raw names (Hand.L, Cube.001) */
function findNode(root: THREE.Object3D, ...names: string[]): THREE.Object3D | undefined {
  for (const name of names) {
    const found = root.getObjectByName(name);
    if (found) return found;
  }
  return undefined;
}

function clampVal(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

/** Merges child meshes by material so each bone adds only 1 draw call per unique color */
function mergeGroupByMaterial(grp: THREE.Group): THREE.Group {
  const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const mats: THREE.Material[] = [];

  for (const child of grp.children) {
    if (!(child as THREE.Mesh).isMesh) continue;
    const mesh = child as THREE.Mesh;
    mesh.updateMatrix();
    const nonIdx = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    nonIdx.applyMatrix4(mesh.matrix);
    for (const attr of Object.keys(nonIdx.attributes)) {
      if (attr !== "position" && attr !== "normal") {
        nonIdx.deleteAttribute(attr);
      }
    }
    if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();
    mesh.geometry.dispose();

    const mat = mesh.material as THREE.Material;
    let list = byMat.get(mat);
    if (!list) {
      list = [];
      byMat.set(mat, list);
      mats.push(mat);
    }
    list.push(nonIdx);
  }

  const mergedGrp = new THREE.Group();
  mergedGrp.position.copy(grp.position);
  mergedGrp.rotation.copy(grp.rotation);
  mergedGrp.scale.copy(grp.scale);

  for (const mat of mats) {
    const parts = byMat.get(mat)!;
    const merged = parts.length === 1 ? parts[0] : mergeGeometries(parts, false);
    if (parts.length > 1) {
      parts.forEach((p) => p.dispose());
    }
    if (merged) {
      merged.computeBoundingSphere();
      mergedGrp.add(new THREE.Mesh(merged, mat));
    }
  }
  return mergedGrp;
}

/** Creates a 1:1 meter-scaled Group attached inside a 100x Armature bone, merged per material */
function buildAccessoryGroup(id: CharacterId, boneTarget: "head" | "body"): THREE.Group | null {
  const grp = new THREE.Group();
  grp.scale.setScalar(0.01); // Compensate Armature [100,100,100] scale cleanly into meters
  if (boneTarget === "body") {
    grp.rotation.y = -((10 * Math.PI) / 180); // Compensate Body bone's +10deg rest yaw
  }

  if (id === "arjun" && boneTarget === "body") {
    const leather = getToonMaterial("#4B2E1E", { rim: false });
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.36), leather);
    strap.position.set(0.0, 0.38, 0.03);
    strap.rotation.z = -0.68;
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.14), leather);
    pouch.position.set(-0.26, 0.16, 0.06);
    grp.add(strap, pouch);
    return mergeGroupByMaterial(grp);
  }

  if (id === "meera" && boneTarget === "head") {
    const hairMat = getToonMaterial("#18151B", { rim: false });
    const ribbonMat = getToonMaterial("#E83E8C", { rim: false });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    crown.position.set(0, 0.57, -0.03);
    crown.rotation.x = -0.24;

    const bunBack = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), hairMat);
    bunBack.position.set(0, 0.48, -0.48);

    grp.add(crown, bunBack);
    for (let i = 0; i < 4; i++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11 - i * 0.016, 8, 6), hairMat);
      bead.position.set(0, 0.32 - i * 0.13, -0.52 - i * 0.01);
      grp.add(bead);
    }
    const tie = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), ribbonMat);
    tie.position.set(0, -0.14, -0.55);
    grp.add(tie);
    return mergeGroupByMaterial(grp);
  }

  if (id === "meera" && boneTarget === "body") {
    const toteMat = getToonMaterial("#F6F0E8", { rim: false });
    const accentMat = getToonMaterial("#E83E8C", { rim: false });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.24), toteMat);
    bag.position.set(-0.28, 0.22, -0.02);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.25), accentMat);
    band.position.set(-0.28, 0.3, -0.02);
    grp.add(bag, band);
    return mergeGroupByMaterial(grp);
  }

  if (id === "karthik" && boneTarget === "body") {
    const darkMat = getToonMaterial("#24201E", { rim: false });
    const tealMat = getToonMaterial("#087E83", { rim: false });
    const packMat = getToonMaterial("#24398A", { rim: false });
    const mustardMat = getToonMaterial("#F4B942", { rim: false });

    const neckband = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.036, 7, 14, Math.PI * 1.25),
      darkMat
    );
    neckband.position.set(0, 0.66, 0.02);
    neckband.rotation.set(Math.PI / 2 + 0.18, 0, -Math.PI * 0.12);

    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 10), tealMat);
    earL.position.set(-0.21, 0.62, 0.17);
    earL.rotation.z = Math.PI / 2;
    const earR = earL.clone();
    earR.position.x = 0.21;

    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.18), packMat);
    pack.position.set(0, 0.38, -0.26);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.19), mustardMat);
    stripe.position.set(0, 0.46, -0.26);

    grp.add(neckband, earL, earR, pack, stripe);
    return mergeGroupByMaterial(grp);
  }

  if (id === "rahul" && boneTarget === "head") {
    const hairMat = getToonMaterial("#18151B", { rim: false });
    const frameMat = getToonMaterial("#1C1E1F", { rim: false });
    const lensMat = getToonMaterial("#0B1B4D", { emissive: "#5AA7A7", glow: 0.22, rim: false });

    const topHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.44),
      hairMat
    );
    topHair.position.set(0, 0.58, -0.02);
    topHair.rotation.x = -0.15;

    const tuftA = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 5), hairMat);
    tuftA.position.set(-0.1, 0.96, 0.26);
    tuftA.rotation.x = 0.55;
    const tuftB = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 5), hairMat);
    tuftB.position.set(0.12, 0.94, 0.24);
    tuftB.rotation.set(0.5, 0, -0.25);

    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.13, 0.04), lensMat);
    lensL.position.set(-0.21, 0.54, 0.56);
    const lensR = lensL.clone();
    lensR.position.x = 0.21;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.04), frameMat);
    bridge.position.set(0, 0.59, 0.56);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.36), frameMat);
    armL.position.set(-0.46, 0.57, 0.38);
    const armR = armL.clone();
    armR.position.x = 0.46;

    grp.add(topHair, tuftA, tuftB, lensL, lensR, bridge, armL, armR);
    return mergeGroupByMaterial(grp);
  }

  if (id === "nandini" && boneTarget === "head") {
    const bandMat = getToonMaterial("#E83E8C", { rim: false });
    const accentMat = getToonMaterial("#F5B000", { rim: false });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.055, 8, 20), bandMat);
    band.position.set(0, 0.74, 0.01);
    band.rotation.x = Math.PI / 2 - 0.18;
    const knot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), accentMat);
    knot.position.set(0.38, 0.78, 0.3);
    grp.add(band, knot);
    return mergeGroupByMaterial(grp);
  }

  return null;
}

function disposeGroupGeometries(grp: THREE.Group | null) {
  if (!grp) return;
  grp.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      (o as THREE.Mesh).geometry.dispose();
    }
  });
}

interface BoneRestEntry {
  node: THREE.Object3D;
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: THREE.Vector3;
}

interface MixerLifecycle {
  mixer: THREE.AnimationMixer;
  idle: THREE.AnimationAction | null;
  walk: THREE.AnimationAction | null;
  sprint: THREE.AnimationAction | null;
  jump: THREE.AnimationAction | null;
}

export function HybridRunner({
  characterId,
  rigRef,
  qualityTier = "high",
  animMode = "hybrid",
}: {
  characterId: CharacterId;
  rigRef: MutableRefObject<HybridRunnerRigHandle | null>;
  qualityTier?: "high" | "low";
  animMode?: AnimIsolationMode;
}) {
  const gltf = useGLTF(HYBRID_CHARACTER_URLS[characterId]);

  const outerRef = useRef<THREE.Group>(null);
  const modelMountRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const handAnchorRef = useRef<THREE.Object3D | null>(null);
  const mixerRef = useRef<MixerLifecycle | null>(null);
  const blinkBarRef = useRef<THREE.Group | null>(null);

  const shadowGeo = useMemo(
    () => getCachedStreetGeometry("hybridChar:shadowGeo", () => new THREE.CircleGeometry(0.58, 22)),
    []
  );
  const shadowMat = useMemo(
    () =>
      getCachedStandardMaterial("hybridChar:shadowMat2", () => {
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext("2d")!;
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
        grad.addColorStop(0, "rgba(22,16,14,0.58)");
        grad.addColorStop(0.45, "rgba(22,16,14,0.28)");
        grad.addColorStop(0.8, "rgba(22,16,14,0.08)");
        grad.addColorStop(1, "rgba(22,16,14,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(canvas);
        return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
      }),
    []
  );

  // Clone scene with SkeletonUtils so every character owns an independent skeleton & rest baseline.
  // Disposable runtime attachments (accessories, blink eyelids, mixer actions) live in useEffect
  // so React StrictMode double-invocations and route re-navigation never leave stopped mixers or disposed geometry.
  const { clone, bones, restPose, boneRestList, eyesMesh, clips } = useMemo(() => {
    const cloned = SkeletonUtils.clone(gltf.scene) as THREE.Group;

    let paletteTex: THREE.Texture | null = null;
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && !paletteTex) {
        const m = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (m?.map) paletteTex = m.map;
      }
    });

    const sharedCharMat = getCachedStandardMaterial("hybridChar:sharedToonMatV2", () => {
      if (paletteTex) {
        paletteTex.needsUpdate = true;
      }
      const mat = new THREE.MeshToonMaterial({
        map: paletteTex,
        gradientMap: getToonGradient(),
        color: "#ffffff",
      });
      // Subtle animated-film warm Fresnel rim so all 5 characters separate cleanly from walls & pavement
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uCharRimColor = gfxPolish.charRimUniforms.uCharRimColor;
        shader.uniforms.uCharRimStrength = gfxPolish.charRimUniforms.uCharRimStrength;
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            "#include <common>\nuniform vec3 uCharRimColor;\nuniform float uCharRimStrength;"
          )
          .replace(
            "#include <opaque_fragment>",
            `float cRim = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
            cRim = smoothstep(0.58, 0.9, cRim);
            outgoingLight += uCharRimColor * cRim * uCharRimStrength;
            #include <opaque_fragment>`
          );
      };
      mat.customProgramCacheKey = () => "hybridCharRimToonV2";
      return mat;
    });

    let foundEyes: THREE.Mesh | null = null;
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = sharedCharMat;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
        if (mesh.geometry.boundingSphere && mesh.geometry.boundingSphere.radius < 0.05) {
          mesh.geometry.boundingSphere.radius = 0.05;
        }
        if (obj.name === "Cube001" || obj.name === "Cube.001") {
          foundEyes = mesh;
        }
      }
    });

    const headBone = findNode(cloned, "Head");
    const bodyBone = findNode(cloned, "Body");
    const handLBone = findNode(cloned, "HandL", "Hand.L");
    const handRBone = findNode(cloned, "HandR", "Hand.R");
    const footLBone = findNode(cloned, "FootL", "Foot.L");
    const footRBone = findNode(cloned, "FootR", "Foot.R");
    const coreBone = findNode(cloned, "CORE");

    // Capture full immutable skeleton rest baseline across CORE & all child bones
    const restEntries: BoneRestEntry[] = [];
    const seen = new Set<THREE.Object3D>();
    (coreBone ?? cloned).traverse((node) => {
      if ((node as THREE.Mesh).isMesh) return;
      if (node === cloned || seen.has(node)) return;
      seen.add(node);
      restEntries.push({
        node,
        pos: node.position.clone(),
        quat: node.quaternion.clone().normalize(),
        scale: node.scale.clone(),
      });
    });

    const restPoseSnapshot = {
      bodyQuat: bodyBone ? bodyBone.quaternion.clone().normalize() : new THREE.Quaternion(),
      headQuat: headBone ? headBone.quaternion.clone().normalize() : new THREE.Quaternion(),
      handLPos: handLBone ? handLBone.position.clone() : new THREE.Vector3(),
      handLQuat: handLBone ? handLBone.quaternion.clone().normalize() : new THREE.Quaternion(),
      handRPos: handRBone ? handRBone.position.clone() : new THREE.Vector3(),
      handRQuat: handRBone ? handRBone.quaternion.clone().normalize() : new THREE.Quaternion(),
    };

    const handAnchor = new THREE.Object3D();
    handAnchor.name = "BatonHandAnchor";
    // Centered inside the skinned right palm/grip (HandR) and oriented forward-upward through the fist
    handAnchor.position.set(0.00029, 0.00172, 0.00016);
    handAnchor.rotation.set(Math.PI / 2, 0, 0);
    if (handRBone) {
      handRBone.add(handAnchor);
    } else if (handLBone) {
      handLBone.add(handAnchor);
    } else {
      cloned.add(handAnchor);
    }
    handAnchorRef.current = handAnchor;

    // Strip CORE.position and *.scale from Jump/Grounded clips cleanly into dedicated cloned clips
    const preparedClips: Record<string, THREE.AnimationClip> = {};
    for (const clip of gltf.animations) {
      if (clip.name === "Armature|Jump" || clip.name === "Armature|Grounded") {
        const filtered = clip.clone();
        filtered.tracks = filtered.tracks.filter(
          (tr) => !tr.name.startsWith("CORE.position") && !tr.name.endsWith(".scale")
        );
        preparedClips[clip.name] = filtered;
      } else {
        preparedClips[clip.name] = clip;
      }
    }

    return {
      clone: cloned,
      bones: {
        head: headBone,
        body: bodyBone,
        handL: handLBone,
        handR: handRBone,
        footL: footLBone,
        footR: footRBone,
        core: coreBone,
      },
      restPose: restPoseSnapshot,
      boneRestList: restEntries,
      eyesMesh: foundEyes as THREE.Mesh | null,
      clips: preparedClips,
    };
  }, [gltf]);

  // Update shadow casting when qualityTier changes dynamically
  useEffect(() => {
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = qualityTier === "high";
      }
    });
  }, [clone, qualityTier]);

  // Own AnimationMixer + procedural accessories inside one symmetric StrictMode-safe useEffect
  useEffect(() => {
    // Restore clean baseline before binding mixer so PropertyMixer._origIndex matches exact rest pose
    for (const entry of boneRestList) {
      entry.node.position.copy(entry.pos);
      entry.node.quaternion.copy(entry.quat);
      entry.node.scale.copy(entry.scale);
    }

    const mixer = new THREE.AnimationMixer(clone);
    const idle = clips["Armature|Idle"] ? mixer.clipAction(clips["Armature|Idle"]) : null;
    const walk = clips["Armature|Walk"] ? mixer.clipAction(clips["Armature|Walk"]) : null;
    const sprint = clips["Armature|Sprint"] ? mixer.clipAction(clips["Armature|Sprint"]) : null;
    const jump = clips["Armature|Jump"] ? mixer.clipAction(clips["Armature|Jump"]) : null;

    if (idle) {
      idle.reset().play();
      idle.setEffectiveWeight(1);
    }
    if (walk) {
      walk.reset().play();
      walk.setEffectiveWeight(0);
      walk.enabled = false;
    }
    if (sprint) {
      sprint.reset().play();
      sprint.setEffectiveWeight(0);
      sprint.enabled = false;
      if (walk) sprint.syncWith(walk);
    }
    if (jump) {
      jump.reset();
      jump.setLoop(THREE.LoopOnce, 1);
      jump.clampWhenFinished = true;
      jump.setEffectiveWeight(0);
      jump.enabled = false;
    }
    mixerRef.current = { mixer, idle, walk, sprint, jump };

    let blinkGrp = new THREE.Group();
    blinkGrp.scale.setScalar(0.01);
    if (bones.head) {
      const lidMat = getToonMaterial(PALETTE.ink, { rim: false });
      const lidGeo = new THREE.BoxGeometry(0.18, 0.035, 0.04);
      const lidL = new THREE.Mesh(lidGeo, lidMat);
      lidL.position.set(-0.22, 0.54, 0.56);
      const lidR = new THREE.Mesh(lidGeo, lidMat);
      lidR.position.set(0.22, 0.54, 0.56);
      blinkGrp.add(lidL, lidR);
      blinkGrp = mergeGroupByMaterial(blinkGrp);
      bones.head.add(blinkGrp);
    }
    blinkGrp.visible = false;
    blinkBarRef.current = blinkGrp;

    const hAcc = buildAccessoryGroup(characterId, "head");
    if (hAcc && bones.head) bones.head.add(hAcc);
    const bAcc = buildAccessoryGroup(characterId, "body");
    if (bAcc && bones.body) bones.body.add(bAcc);

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clone);
      mixerRef.current = null;
      if (hAcc) {
        hAcc.removeFromParent();
        disposeGroupGeometries(hAcc);
      }
      if (bAcc) {
        bAcc.removeFromParent();
        disposeGroupGeometries(bAcc);
      }
      blinkGrp.removeFromParent();
      disposeGroupGeometries(blinkGrp);
      blinkBarRef.current = null;
    };
  }, [clone, clips, bones, boneRestList, characterId]);

  const seed = characterId.charCodeAt(0) * 37 + characterId.length * 13;
  const animState = useRef({
    mode: "idle" as RunnerLocomotionMode,
    wIdle: 1,
    wWalk: 0,
    wSprint: 0,
    wJump: 0,
    wasJumping: false,
    wasVisible: false,
    run: 0,
    cheer: 0,
    wave: 0,
    greet: 0,
    hop: 0,
    reach: 0,
    hold: 0,
    look: 0,
    headYaw: 0,
    headTilt: 0,
    blink: 2 + seededRandom(seed)() * 3,
    phase: seededRandom(seed + 7)() * 6,
    lastStep: 0,
  });

  // Synchronously bind rig handle before first R3F useFrame runs so Suspense swap never misses a frame
  useLayoutEffect(() => {
    if (outerRef.current && handAnchorRef.current) {
      rigRef.current = {
        root: outerRef.current,
        hand: handAnchorRef.current,
        pose: { run: 0, stride: 0, cheer: 0, wave: 0, lift: 0, look: 1 },
        debug: {
          mode: "idle",
          animMode,
          wIdle: 1,
          wWalk: 0,
          wSprint: 0,
          wJump: 0,
          jumpTime: 0,
          wave: 0,
          greet: 0,
          hop: 0,
          reach: 0,
          cheer: 0,
          dt: 0,
          bodyUpY: 1,
          bodyEulerDeg: [0, 0, 0],
          headEulerDeg: [0, 0, 0],
          handLEulerDeg: [0, 0, 0],
          handREulerDeg: [0, 0, 0],
          footLEulerDeg: [0, 0, 0],
          scaleDev: 0,
          nonNormQuat: false,
          running: true,
          invalidTransform: false,
        },
      };
    }
  }, [rigRef, clone, animMode]);

  // Execute strictly AFTER RelayRunners choreography (-2) and BEFORE baton/camera sync (0)
  useFrame(({ clock }, delta) => {
    const rig = rigRef.current;
    const lifecycle = mixerRef.current;
    if (!rig || !lifecycle) return;

    const st = animState.current;
    if (!rig.root.visible) {
      st.wasVisible = false;
      return;
    }

    const dt = clampVal(delta, 0.0001, 0.04);
    const t = clock.elapsedTime;
    const pose = rig.pose;
    const styleIdx = pose.style ?? 0;
    const stylePhase = styleIdx * 1.25;

    // 1. Always restore complete skeleton rest baseline BEFORE mixer or overlays run
    for (let i = 0; i < boneRestList.length; i++) {
      const entry = boneRestList[i];
      entry.node.position.copy(entry.pos);
      entry.node.quaternion.copy(entry.quat);
      entry.node.scale.copy(entry.scale);
    }
    if (modelMountRef.current) {
      modelMountRef.current.position.y = 0;
    }

    if (animMode === "rest") {
      clone.updateMatrixWorld(true);
      if (rig.debug) {
        rig.debug.mode = "idle";
        rig.debug.animMode = animMode;
        rig.debug.wIdle = 1;
        rig.debug.wWalk = 0;
        rig.debug.wSprint = 0;
        rig.debug.wJump = 0;
        rig.debug.bodyUpY = 1;
        rig.debug.scaleDev = 0;
        rig.debug.nonNormQuat = false;
        rig.debug.running = false;
        rig.debug.invalidTransform = false;
      }
      return;
    }

    // 2. Smooth/snap high-level pose channels
    if (!st.wasVisible || pose.snap) {
      st.wasVisible = true;
      st.run = pose.run;
      st.cheer = pose.cheer;
      st.wave = pose.wave;
      st.greet = pose.greet ?? 0;
      st.hop = pose.hop ?? 0;
      st.reach = pose.reach ?? 0;
      st.hold = pose.hasBaton ? 1 : 0;
      st.look = pose.look;
      st.headYaw = pose.headYaw ?? 0;
      st.headTilt = pose.headTilt ?? 0;
      st.mode = st.run > 0.72 ? "sprint" : st.run > 0.16 ? "walk" : "idle";
      st.wIdle = st.mode === "idle" ? 1 : 0;
      st.wWalk = st.mode === "walk" ? 1 : 0;
      st.wSprint = st.mode === "sprint" ? 1 : 0;
      st.wJump = 0;
      st.wasJumping = false;
    } else {
      const poseDamp = 1 - Math.exp(-9 * dt);
      const locoDamp = 1 - Math.exp(-8 * dt);
      st.run += (pose.run - st.run) * locoDamp;
      st.cheer += (pose.cheer - st.cheer) * poseDamp;
      st.wave += (pose.wave - st.wave) * poseDamp;
      st.greet += ((pose.greet ?? 0) - st.greet) * poseDamp;
      st.hop += ((pose.hop ?? 0) - st.hop) * poseDamp;
      st.reach += ((pose.reach ?? 0) - st.reach) * poseDamp;
      st.hold += ((pose.hasBaton ? 1 : 0) - st.hold) * poseDamp;
      st.look += (pose.look - st.look) * poseDamp;
      st.headYaw += ((pose.headYaw ?? 0) - st.headYaw) * poseDamp;
      st.headTilt += ((pose.headTilt ?? 0) - st.headTilt) * poseDamp;
    }

    if (st.run < 0.005 && pose.run < 0.005) st.run = 0;
    if (st.wave < 0.004 && pose.wave < 0.004) st.wave = 0;
    if (st.greet < 0.004 && (pose.greet ?? 0) < 0.004) st.greet = 0;
    if (st.hop < 0.004 && (pose.hop ?? 0) < 0.004) st.hop = 0;
    if (st.reach < 0.004 && (pose.reach ?? 0) < 0.004) st.reach = 0;
    if (st.hold < 0.004 && !pose.hasBaton) st.hold = 0;
    if (st.cheer < 0.004 && pose.cheer < 0.004) st.cheer = 0;

    st.phase += 3.3 * pose.stride + 0.4 * dt * st.cheer * 8;
    const stepIdx = Math.floor(st.phase / Math.PI);
    if (stepIdx !== st.lastStep) {
      st.lastStep = stepIdx;
      if (st.run > 0.4) storyState.steps++;
    }

    // 3. Convex locomotion state machine (normalized weights always sum to 1.0)
    const activeMove = st.run * (1 - st.cheer);
    if (st.cheer > 0.35 || pose.snap) {
      st.mode = activeMove > 0.72 ? "sprint" : activeMove > 0.16 ? "walk" : "idle";
    } else if (st.mode === "idle") {
      if (activeMove > 0.16) st.mode = activeMove > 0.72 ? "sprint" : "walk";
    } else if (st.mode === "walk") {
      if (activeMove < 0.08) st.mode = "idle";
      else if (activeMove > 0.72) st.mode = "sprint";
    } else {
      if (activeMove < 0.08) st.mode = "idle";
      else if (activeMove < 0.54) st.mode = "walk";
    }

    const wantIdle = st.mode === "idle" ? 1 : 0;
    const wantWalk = st.mode === "walk" ? 1 : 0;
    const wantSprint = st.mode === "sprint" ? 1 : 0;
    const wantJump = pose.lift > 0.08;
    const targetJumpW = wantJump ? clampVal(pose.lift * 1.15, 0, 0.45) : 0;

    const blendAlpha = 1 - Math.exp(-8.5 * dt);
    st.wIdle += (wantIdle - st.wIdle) * blendAlpha;
    st.wWalk += (wantWalk - st.wWalk) * blendAlpha;
    st.wSprint += (wantSprint - st.wSprint) * blendAlpha;
    st.wJump += (targetJumpW - st.wJump) * (1 - Math.exp(-12 * dt));
    if (!wantJump && st.wJump < 0.003) st.wJump = 0;

    const wSum = st.wIdle + st.wWalk + st.wSprint;
    const jumpFactor = 1 - st.wJump;
    const nIdle = wSum > 0 ? (st.wIdle / wSum) * jumpFactor : jumpFactor;
    const nWalk = wSum > 0 ? (st.wWalk / wSum) * jumpFactor : 0;
    const nSprint = wSum > 0 ? (st.wSprint / wSum) * jumpFactor : 0;

    const { mixer, idle, walk, sprint, jump } = lifecycle;
    const gaitVar = 0.97 + (styleIdx % 3) * 0.025;
    const strideScale = (storyState.reduced ? 0.5 : 0.92 + activeMove * 0.48) * gaitVar;

    if (animMode === "clips" || animMode === "hybrid") {
      if (idle) {
        if (!idle.isRunning()) idle.play();
        idle.enabled = nIdle > 0.002;
        idle.setEffectiveWeight(nIdle);
        idle.setEffectiveTimeScale(storyState.reduced ? 0.25 : 0.92 + styleIdx * 0.03);
      }
      if (walk) {
        if (!walk.isRunning()) walk.play();
        walk.enabled = nWalk > 0.002;
        walk.setEffectiveWeight(nWalk);
        walk.setEffectiveTimeScale(strideScale);
      }
      if (sprint) {
        if (!sprint.isRunning()) sprint.play();
        sprint.enabled = nSprint > 0.002;
        sprint.setEffectiveWeight(nSprint);
        sprint.setEffectiveTimeScale(strideScale);
      }
      if (jump) {
        if (wantJump && !st.wasJumping) {
          jump.enabled = true;
          jump.reset().play();
        }
        st.wasJumping = wantJump;
        jump.enabled = st.wJump > 0.002;
        jump.setEffectiveWeight(st.wJump);
        if (!wantJump && st.wJump <= 0.002) {
          jump.time = 0;
        }
      }

      mixer.update(storyState.reduced ? dt * 0.25 : dt);
    }

    // 4. Bounded procedural overlays relative to freshly evaluated post-mixer pose
    let totalHop = 0;
    if (animMode === "procedural" || animMode === "hybrid") {
      if (bones.body) {
        const breathPitch = nIdle * 0.005 * Math.sin(1.6 * t + stylePhase);
        const sprintLean = clampVal(nSprint * 0.07 + 0.04 * st.reach, -0.14, 0.14);
        const cheerSway = clampVal(st.cheer * 0.028 * Math.sin(4.5 * t + stylePhase), -0.06, 0.06);
        scratchEuler.set(sprintLean + breathPitch, 0, cheerSway);
        scratchQuat.setFromEuler(scratchEuler);
        bones.body.quaternion.multiply(scratchQuat).normalize();
      }

      if (bones.head) {
        const ptrYaw = 0.16 * storyState.pointer.x * st.look * (1 - 0.85 * activeMove);
        const ptrPitch = 0.09 * storyState.pointer.y * st.look * (1 - 0.85 * activeMove);
        const microRoll = nIdle * 0.005 * Math.sin(1.3 * t + stylePhase);
        const cheerBob = st.cheer * 0.055 * Math.sin(5.5 * t + stylePhase);
        scratchEuler.set(
          clampVal(-ptrPitch - 0.06 * nSprint + cheerBob, -0.24, 0.24),
          clampVal(ptrYaw + st.headYaw, -0.45, 0.45),
          clampVal(st.headTilt + microRoll, -0.22, 0.22)
        );
        scratchQuat.setFromEuler(scratchEuler);
        bones.head.quaternion.multiply(scratchQuat).normalize();
      }

      // Left arm (HandL) stays completely free for wave, greet, and victory cheer
      const leftSum = st.wave + st.greet + st.cheer;
      const armOverrideL = Math.min(leftSum, 1);
      if (bones.handL && armOverrideL > 0.002) {
        const nw = st.wave / leftSum;
        const ng = st.greet / leftSum;
        const nc = st.cheer / leftSum;

        const waveZ = Math.PI - 0.35 + 0.42 * Math.sin(9 * t + stylePhase);
        scratchEuler.set(-0.35, 0, waveZ);
        scratchQWave.copy(restPose.handLQuat).multiply(scratchQuat.setFromEuler(scratchEuler));

        scratchEuler.set(-0.3, 0, Math.PI - 0.45 + 0.32 * Math.sin(7.5 * t + stylePhase));
        scratchQReach.copy(restPose.handLQuat).multiply(scratchQuat.setFromEuler(scratchEuler));

        const pump = 0.2 * Math.sin(5.8 * t + stylePhase);
        scratchEuler.set(-0.55, 0, Math.PI - 0.25 + pump);
        scratchQCheer.copy(restPose.handLQuat).multiply(scratchQuat.setFromEuler(scratchEuler));

        scratchQTargetL.copy(scratchQWave);
        if (ng > 0.001) {
          scratchQTargetL.slerp(scratchQReach, ng / Math.max(nw + ng, 0.001));
        }
        if (nc > 0.001) {
          scratchQTargetL.slerp(scratchQCheer, nc);
        }
        scratchQTargetL.normalize();

        const liftL = styleIdx === 1 ? 0.0018 : 0.0012;
        const cheerExtraY = pump * liftL + (styleIdx === 1 ? 0.0008 : 0);
        scratchPosTarget.set(
          wavePosL.x * nw + greetPosL.x * ng + cheerPosL.x * nc,
          wavePosL.y * nw + greetPosL.y * ng + (cheerPosL.y + cheerExtraY) * nc,
          wavePosL.z * nw + greetPosL.z * ng + cheerPosL.z * nc
        );

        bones.handL.quaternion.slerp(scratchQTargetL, armOverrideL).normalize();
        bones.handL.position.lerp(scratchPosTarget, armOverrideL);
      }

      // Right arm (HandR) cradles the relay baton forward in view, extends during handoff reach, and raises on finale cheer
      const holdEff = st.hold * (1 - Math.min(st.reach + st.cheer, 1) * 0.85);
      const rightSum = holdEff + st.reach + st.cheer;
      const armOverrideR = Math.min(rightSum, 1);
      if (bones.handR && armOverrideR > 0.002) {
        const nh = holdEff / rightSum;
        const nr = st.reach / rightSum;
        const nc = st.cheer / rightSum;

        // Forward-diagonal carry pose with gentle sprint pump so the baton is clearly held & visible from all angles
        const carrySwing = Math.sin(st.phase) * activeMove * 0.16;
        scratchEuler.set(0.55 + carrySwing, -0.45, -0.3);
        scratchQWave.copy(restPose.handRQuat).multiply(scratchQuat.setFromEuler(scratchEuler));

        // Handoff reach: extend right palm forward toward partner
        scratchEuler.set(0.88, -0.22, -0.15);
        scratchQReach.copy(restPose.handRQuat).multiply(scratchQuat.setFromEuler(scratchEuler));

        const pump = 0.2 * Math.sin(5.8 * t + stylePhase);
        const altR = styleIdx === 4 ? -0.45 : 1.0;
        scratchEuler.set(
          -0.55,
          0,
          (-Math.PI + 0.25) * (styleIdx === 4 ? 0.55 : 1) - pump * altR
        );
        scratchQCheer.copy(restPose.handRQuat).multiply(scratchQuat.setFromEuler(scratchEuler));

        scratchQTargetR.copy(scratchQWave);
        if (nr > 0.001) {
          scratchQTargetR.slerp(scratchQReach, nr / Math.max(nh + nr, 0.001));
        }
        if (nc > 0.001) {
          scratchQTargetR.slerp(scratchQCheer, nc);
        }
        scratchQTargetR.normalize();

        const carryLift = activeMove * 0.0003 * Math.abs(Math.sin(st.phase));
        const carryFwd = Math.sin(st.phase) * activeMove * 0.0007;
        scratchPosTarget.set(
          carryPosR.x * nh + reachPosR.x * nr + cheerPosR.x * nc,
          (carryPosR.y + carryLift) * nh + reachPosR.y * nr + (cheerPosR.y + pump * 0.0012 * altR) * nc,
          (carryPosR.z + carryFwd) * nh + reachPosR.z * nr + cheerPosR.z * nc
        );

        bones.handR.quaternion.slerp(scratchQTargetR, armOverrideR).normalize();
        bones.handR.position.lerp(scratchPosTarget, armOverrideR);
      }

      const cheerAmp = styleIdx === 2 ? 0.12 : styleIdx === 3 ? 0.2 : 0.22;
      const cheerHop = st.cheer * Math.abs(Math.sin(5.8 * t + stylePhase)) * cheerAmp;
      const introHop = st.hop * Math.abs(Math.sin(6.6 * t + stylePhase)) * 0.22;
      totalHop = cheerHop + introHop;
      if (modelMountRef.current) {
        modelMountRef.current.position.y = totalHop;
      }
    }

    // 5. Synchronize skeleton matrices for accessories and baton anchor
    clone.updateMatrixWorld(true);

    // Periodic crisp eye blink
    st.blink -= dt;
    const isBlinking = st.blink < 0.09 && st.blink > 0;
    if (st.blink < 0) st.blink = 2.2 + ((7.31 * t + stylePhase) % 1) * 3.8;
    if (eyesMesh) eyesMesh.visible = !isBlinking;
    if (blinkBarRef.current) blinkBarRef.current.visible = isBlinking;

    if (shadowRef.current) {
      const air = Math.max(totalHop, pose.lift);
      shadowRef.current.scale.setScalar(1 / (1 + 1.5 * air));
    }

    // 6. Populate telemetry snapshot cleanly when requested
    if (rig.debug) {
      const toDegTuple = (bone?: THREE.Object3D): [number, number, number] => {
        if (!bone) return [0, 0, 0];
        scratchDbgEuler.setFromQuaternion(bone.quaternion, "YXZ");
        return [
          Math.round(scratchDbgEuler.x * RAD_TO_DEG * 10) / 10,
          Math.round(scratchDbgEuler.y * RAD_TO_DEG * 10) / 10,
          Math.round(scratchDbgEuler.z * RAD_TO_DEG * 10) / 10,
        ];
      };

      let bodyUpY = 1;
      if (bones.body) {
        bones.body.getWorldQuaternion(scratchWorldQ);
        scratchWorldUp.set(0, 1, 0).applyQuaternion(scratchWorldQ);
        bodyUpY = scratchWorldUp.y;
      }

      let maxScaleDev = 0;
      let nonNormQuat = false;
      for (const bone of [bones.core, bones.body, bones.head, bones.handL, bones.handR]) {
        if (!bone) continue;
        const ql = bone.quaternion.length();
        if (!Number.isFinite(ql) || Math.abs(ql - 1) > 1e-2) nonNormQuat = true;
        maxScaleDev = Math.max(
          maxScaleDev,
          Math.abs(bone.scale.x - 1),
          Math.abs(bone.scale.y - 1),
          Math.abs(bone.scale.z - 1)
        );
      }

      const invalidPos =
        !Number.isFinite(rig.root.position.x) ||
        !Number.isFinite(rig.root.position.y) ||
        !Number.isFinite(rig.root.position.z) ||
        !Number.isFinite(rig.root.rotation.y);

      rig.debug.mode = st.mode;
      rig.debug.animMode = animMode;
      rig.debug.wIdle = nIdle;
      rig.debug.wWalk = nWalk;
      rig.debug.wSprint = nSprint;
      rig.debug.wJump = st.wJump;
      rig.debug.jumpTime = jump?.time ?? 0;
      rig.debug.wave = st.wave;
      rig.debug.greet = st.greet;
      rig.debug.hop = st.hop;
      rig.debug.reach = st.reach;
      rig.debug.cheer = st.cheer;
      rig.debug.dt = dt;
      rig.debug.bodyUpY = bodyUpY;
      rig.debug.bodyEulerDeg = toDegTuple(bones.body);
      rig.debug.headEulerDeg = toDegTuple(bones.head);
      rig.debug.handLEulerDeg = toDegTuple(bones.handL);
      rig.debug.handREulerDeg = toDegTuple(bones.handR);
      rig.debug.footLEulerDeg = toDegTuple(bones.footL);
      rig.debug.scaleDev = maxScaleDev;
      rig.debug.nonNormQuat = nonNormQuat;
      rig.debug.running = Boolean(idle?.isRunning() || walk?.isRunning() || sprint?.isRunning());
      rig.debug.invalidTransform = invalidPos || nonNormQuat || bodyUpY < 0.72 || maxScaleDev > 0.05;
    }
  }, -1);

  return (
    <group ref={outerRef}>
      <mesh
        ref={shadowRef}
        geometry={shadowGeo}
        material={shadowMat}
        rotation-x={-Math.PI / 2}
        position-y={0.03}
        renderOrder={1}
      />
      <group ref={modelMountRef}>
        <primitive object={clone} />
      </group>
    </group>
  );
}
