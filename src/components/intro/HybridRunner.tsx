"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PALETTE, storyState } from "@/lib/storyState";
import { getToonMaterial, seededRandom } from "./RelayTrack";
import { getCachedStandardMaterial } from "./textures/proceduralTextures";

/** Master rollback switch: set to false to revert immediately to ProceduralRunner */
export const ENABLE_IMPORTED_CHARACTERS = true;

export type CharacterId = "arjun" | "meera" | "karthik" | "rahul" | "nandini";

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
  };
}

export const HYBRID_CHARACTER_URLS: Record<CharacterId, string> = {
  arjun: "/models/characters/arjun.glb",
  meera: "/models/characters/meera.glb",
  karthik: "/models/characters/karthik.glb",
  rahul: "/models/characters/rahul.glb",
  nandini: "/models/characters/nandini.glb",
};

if (ENABLE_IMPORTED_CHARACTERS) {
  Object.values(HYBRID_CHARACTER_URLS).forEach((u) => useGLTF.preload(u));
}

const scratchEuler = new THREE.Euler();
const scratchQuat = new THREE.Quaternion();
const cheerPosL = new THREE.Vector3(-0.0046, 0.0048, 0.0008);
const cheerPosR = new THREE.Vector3(0.0046, 0.0048, 0.0008);
const wavePosL = new THREE.Vector3(-0.0048, 0.0038, 0.0012);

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

    // Top crown + tousled front hair to replace stripped cap seamlessly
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

    // Stylized sunglasses at eye height (y_head = 0.55, z_head = 0.56)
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

export function HybridRunner({
  characterId,
  rigRef,
  qualityTier = "high",
}: {
  characterId: CharacterId;
  rigRef: MutableRefObject<HybridRunnerRigHandle | null>;
  qualityTier?: "high" | "low";
}) {
  const gltf = useGLTF(HYBRID_CHARACTER_URLS[characterId]);

  const outerRef = useRef<THREE.Group>(null);
  const modelMountRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const handAnchorRef = useRef<THREE.Object3D | null>(null);

  const shadowGeo = useMemo(() => new THREE.CircleGeometry(0.56, 20), []);
  const shadowMat = useMemo(
    () =>
      getCachedStandardMaterial("hybridChar:shadowMat", () => {
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext("2d")!;
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, "rgba(10,2,6,0.52)");
        grad.addColorStop(0.6, "rgba(10,2,6,0.22)");
        grad.addColorStop(1, "rgba(10,2,6,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(canvas);
        return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
      }),
    []
  );

  // Clone scene with SkeletonUtils so each character has an independent skeleton,
  // while deduplicating geometry & sharing one palette texture/material across the entire squad!
  const { clone, bones, eyesMesh, blinkBar, headAcc, bodyAcc, clips } = useMemo(() => {
    const cloned = SkeletonUtils.clone(gltf.scene) as THREE.Group;

    let paletteTex: THREE.Texture | null = null;
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && !paletteTex) {
        const m = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (m?.map) paletteTex = m.map;
      }
    });

    const sharedCharMat = getCachedStandardMaterial("hybridChar:sharedToonMatV1", () => {
      if (paletteTex) {
        paletteTex.needsUpdate = true;
      }
      return new THREE.MeshToonMaterial({
        map: paletteTex,
        color: "#ffffff",
      });
    });

    let foundEyes: THREE.Mesh | null = null;
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = sharedCharMat;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = true;
        if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
        if (mesh.geometry.boundingSphere && mesh.geometry.boundingSphere.radius < 0.04) {
          mesh.geometry.boundingSphere.radius *= 1.5;
        }
        if (obj.name === "Cube.001") foundEyes = mesh;
      }
    });

    const headBone = cloned.getObjectByName("Head") as THREE.Object3D | undefined;
    const bodyBone = cloned.getObjectByName("Body") as THREE.Object3D | undefined;
    const handLBone = cloned.getObjectByName("Hand.L") as THREE.Object3D | undefined;
    const handRBone = cloned.getObjectByName("Hand.R") as THREE.Object3D | undefined;
    const coreBone = cloned.getObjectByName("CORE") as THREE.Object3D | undefined;

    // Attach baton anchor to Hand.L (worldPosition compensates Armature 100x scale cleanly)
    const handAnchor = new THREE.Object3D();
    handAnchor.position.set(0, 0.0012, 0.0005);
    if (handLBone) {
      handLBone.add(handAnchor);
    } else {
      cloned.add(handAnchor);
    }
    handAnchorRef.current = handAnchor;

    // Subtle dark closed-eyelid bar toggled visible only during brief 90ms eye blinks
    let blinkGrp = new THREE.Group();
    blinkGrp.scale.setScalar(0.01);
    if (headBone) {
      const lidMat = getToonMaterial(PALETTE.ink, { rim: false });
      const lidGeo = new THREE.BoxGeometry(0.18, 0.035, 0.04);
      const lidL = new THREE.Mesh(lidGeo, lidMat);
      lidL.position.set(-0.22, 0.54, 0.56);
      const lidR = new THREE.Mesh(lidGeo, lidMat);
      lidR.position.set(0.22, 0.54, 0.56);
      blinkGrp.add(lidL, lidR);
      blinkGrp = mergeGroupByMaterial(blinkGrp);
      headBone.add(blinkGrp);
    }
    blinkGrp.visible = false;

    const hAcc = buildAccessoryGroup(characterId, "head");
    if (hAcc && headBone) headBone.add(hAcc);
    const bAcc = buildAccessoryGroup(characterId, "body");
    if (bAcc && bodyBone) bodyBone.add(bAcc);

    // Prepare clips (strip CORE.position from Jump/Grounded so procedural jumpY never double-bounces)
    const preparedClips: Record<string, THREE.AnimationClip> = {};
    for (const clip of gltf.animations) {
      if (clip.name === "Armature|Jump" || clip.name === "Armature|Grounded") {
        const filtered = clip.clone();
        filtered.tracks = filtered.tracks.filter((tr) => !tr.name.startsWith("CORE.position"));
        preparedClips[clip.name] = filtered;
      } else {
        preparedClips[clip.name] = clip;
      }
    }

    return {
      clone: cloned,
      bones: { head: headBone, body: bodyBone, handL: handLBone, handR: handRBone, core: coreBone },
      eyesMesh: foundEyes as THREE.Mesh | null,
      blinkBar: blinkGrp,
      headAcc: hAcc,
      bodyAcc: bAcc,
      clips: preparedClips,
    };
  }, [gltf, characterId]);

  // Update shadow casting when qualityTier changes dynamically
  useEffect(() => {
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = qualityTier === "high";
      }
    });
  }, [clone, qualityTier]);

  const mixerAndActions = useMemo(() => {
    const mixer = new THREE.AnimationMixer(clone);
    const idle = clips["Armature|Idle"] ? mixer.clipAction(clips["Armature|Idle"]) : null;
    const walk = clips["Armature|Walk"] ? mixer.clipAction(clips["Armature|Walk"]) : null;
    const sprint = clips["Armature|Sprint"] ? mixer.clipAction(clips["Armature|Sprint"]) : null;
    const jump = clips["Armature|Jump"] ? mixer.clipAction(clips["Armature|Jump"]) : null;

    idle?.play();
    walk?.play();
    sprint?.play();
    jump?.play();

    if (walk) walk.setEffectiveWeight(0);
    if (sprint) sprint.setEffectiveWeight(0);
    if (jump) jump.setEffectiveWeight(0);

    return { mixer, idle, walk, sprint, jump };
  }, [clone, clips]);

  const seed = characterId.charCodeAt(0) * 37 + characterId.length * 13;
  const animState = useRef({
    run: 0,
    cheer: 0,
    wave: 0,
    look: 0,
    blink: 2 + seededRandom(seed)() * 3,
    phase: seededRandom(seed + 7)() * 6,
    lastStep: 0,
  });

  useEffect(() => {
    return () => {
      mixerAndActions.mixer.stopAllAction();
      mixerAndActions.mixer.uncacheRoot(clone);
      disposeGroupGeometries(headAcc);
      disposeGroupGeometries(bodyAcc);
      disposeGroupGeometries(blinkBar);
      shadowGeo.dispose();
    };
  }, [mixerAndActions, clone, headAcc, bodyAcc, blinkBar, shadowGeo]);

  useFrame(({ clock }, delta) => {
    if (outerRef.current && handAnchorRef.current && rigRef.current?.root !== outerRef.current) {
      rigRef.current = {
        root: outerRef.current,
        hand: handAnchorRef.current,
        pose: { run: 0, stride: 0, cheer: 0, wave: 0, lift: 0, look: 1 },
      };
    }

    const rig = rigRef.current;
    if (!rig || !rig.root.visible) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const st = animState.current;
    const pose = rig.pose;
    const damp = 1 - Math.exp(-7 * dt);

    st.run += (pose.run - st.run) * damp;
    st.cheer += (pose.cheer - st.cheer) * damp;
    st.wave += (pose.wave - st.wave) * damp;
    st.look += (pose.look - st.look) * damp;

    // Count footsteps cleanly so storyAudio / steps counters preserve behavior
    st.phase += 3.3 * pose.stride + 0.4 * dt * st.cheer * 8;
    const stepIdx = Math.floor(st.phase / Math.PI);
    if (stepIdx !== st.lastStep) {
      st.lastStep = stepIdx;
      if (st.run > 0.4) storyState.steps++;
    }

    const activeMove = st.run * (1 - st.cheer);
    const sprintW = THREE.MathUtils.smoothstep(activeMove, 0.4, 0.92);
    const walkW = Math.min(activeMove * 2.1, 1) * (1 - sprintW);
    const jumpW = pose.lift > 0.05 ? Math.min(pose.lift * 1.4, 0.55) : 0;
    const idleW = Math.max(0, 1 - walkW - sprintW - jumpW * 0.5);

    const { mixer, idle, walk, sprint, jump } = mixerAndActions;
    if (idle) idle.setEffectiveWeight(idleW);
    if (walk) {
      walk.setEffectiveWeight(walkW);
      walk.setEffectiveTimeScale(storyState.reduced ? 0.6 : 0.85 + activeMove * 0.55);
    }
    if (sprint) {
      sprint.setEffectiveWeight(sprintW);
      sprint.setEffectiveTimeScale(storyState.reduced ? 0.6 : 0.8 + activeMove * 0.65);
    }
    if (jump) jump.setEffectiveWeight(jumpW);

    mixer.update(storyState.reduced ? dt * 0.25 : dt);

    // Procedural additive bone overrides after mixer evaluation
    if (bones.head) {
      const ptrYaw = 0.65 * storyState.pointer.x * st.look * (1 - 0.8 * st.run);
      const ptrPitch = 0.35 * storyState.pointer.y * st.look * (1 - 0.8 * st.run);
      scratchEuler.set(-ptrPitch - 0.1 * st.run, ptrYaw, 0);
      scratchQuat.setFromEuler(scratchEuler);
      bones.head.quaternion.multiply(scratchQuat);
    }

    if (bones.handL && st.wave > 0.01) {
      bones.handL.position.lerp(wavePosL, st.wave * 0.85);
      // Rest Hand.L fingers point down (+157.9deg); flip Z by +PI so the waving palm rises upward
      scratchEuler.set(-0.35 * st.wave, 0, (Math.PI - 0.35 + 0.45 * Math.sin(9 * t)) * st.wave);
      scratchQuat.setFromEuler(scratchEuler);
      bones.handL.quaternion.multiply(scratchQuat);
    }

    if (st.cheer > 0.01) {
      const pump = 0.18 * Math.sin(6.5 * t);
      if (bones.handL) {
        bones.handL.position.lerp(cheerPosL, st.cheer);
        bones.handL.position.y += pump * 0.0012 * st.cheer;
        scratchEuler.set(-0.55 * st.cheer, 0, (Math.PI - 0.25 + pump) * st.cheer);
        scratchQuat.setFromEuler(scratchEuler);
        bones.handL.quaternion.multiply(scratchQuat);
      }
      if (bones.handR) {
        bones.handR.position.lerp(cheerPosR, st.cheer);
        bones.handR.position.y += pump * 0.0012 * st.cheer;
        scratchEuler.set(-0.55 * st.cheer, 0, (-Math.PI + 0.25 - pump) * st.cheer);
        scratchQuat.setFromEuler(scratchQuat);
        bones.handR.quaternion.multiply(scratchQuat);
      }
    }

    // Celebratory hop on finish plaza (jumpY is applied to outer root by RelayRunners)
    const cheerHop = st.cheer * Math.abs(Math.sin(6.5 * t)) * 0.28;
    if (modelMountRef.current) {
      modelMountRef.current.position.y = cheerHop;
    }

    // Periodic crisp eye blink
    st.blink -= dt;
    const isBlinking = st.blink < 0.09 && st.blink > 0;
    if (st.blink < 0) st.blink = 2.2 + ((7.31 * t) % 1) * 3.8;
    if (eyesMesh) eyesMesh.visible = !isBlinking;
    blinkBar.visible = isBlinking;

    if (shadowRef.current) {
      const air = Math.max(cheerHop, pose.lift);
      shadowRef.current.scale.setScalar(1 / (1 + 1.5 * air));
    }
  });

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
