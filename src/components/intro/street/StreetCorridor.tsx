"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LANDMARKS, storyState } from "@/lib/storyState";
import {
  TRACK_LENGTH,
  createTrackFrame,
  getToonMaterial,
  sampleTrackFrame,
  seededRandom,
  trackPoint,
  trackShaderUniforms,
  trackYaw,
} from "../RelayTrack";
import {
  getCachedStandardMaterial,
  getRangoliTexture,
  getRoadTexture,
  getStonePavementTexture,
  getTilePavementTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { getCachedStreetGeometry } from "./streetGeometry";
import { inwardRoadYaw, isDebugCullingEnabled } from "./streetPlacement";
import { envAnim } from "./streetEnvironmentAnim";

function buildRibbonGeometry(
  strips: ReadonlyArray<readonly [number, number, number, number, number]>,
  segs = 640,
  uvScaleX = 1,
  uvScaleY = 1
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const frame = createTrackFrame();
  const pL = new THREE.Vector3();
  const pR = new THREE.Vector3();

  for (const [lx, ly, rx, ry, uTile] of strips) {
    const base = positions.length / 3;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      sampleTrackFrame(u, frame);
      pL.copy(frame.pos).addScaledVector(frame.right, lx).addScaledVector(frame.up, ly);
      pR.copy(frame.pos).addScaledVector(frame.right, rx).addScaledVector(frame.up, ry);
      positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
      uvs.push(0, u * TRACK_LENGTH * uvScaleY, uTile * uvScaleX, u * TRACK_LENGTH * uvScaleY);
      if (i < segs) {
        const v = base + i * 2;
        indices.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

export function isPlazaZone(u: number): boolean {
  return (
    u < 0.045 ||
    (u > 0.165 && u < 0.255) ||
    (u > 0.34 && u < 0.435) ||
    (u > 0.515 && u < 0.635) ||
    (u > 0.715 && u < 0.815) ||
    u > 0.91
  );
}

/** Continuous terrain plane seamlessly matching track elevation so there is never a floating edge */
function GroundedCityTerrain() {
  const geo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:terrainV1", () => {
        const width = 760;
        const depth = 680;
        const segX = 76;
        const segZ = 84;
        const g = new THREE.PlaneGeometry(width, depth, segX, segZ);
        g.rotateX(-Math.PI / 2);
        g.translate(0, 0, -140);

        // Pre-sample 64 coarse points along trackCurve for fast nearest-height lookup
        const samples: { x: number; y: number; z: number }[] = [];
        const f = createTrackFrame();
        for (let i = 0; i <= 64; i++) {
          sampleTrackFrame(i / 64, f);
          samples.push({ x: f.pos.x, y: f.pos.y, z: f.pos.z });
        }

        const pos = g.attributes.position as THREE.BufferAttribute;
        const colors = new Float32Array(pos.count * 3);
        const earthCol = new THREE.Color(STREET_PALETTE.earthGround);
        const grassCol = new THREE.Color(STREET_PALETTE.earthGrass);
        const tmpCol = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vz = pos.getZ(i);

          let minD2 = Infinity;
          let nearestY = 0;
          for (let s = 0; s < samples.length; s++) {
            const dx = vx - samples[s].x;
            const dz = vz - samples[s].z;
            const d2 = dx * dx + dz * dz;
            if (d2 < minD2) {
              minD2 = d2;
              nearestY = samples[s].y;
            }
          }

          const dist = Math.sqrt(minD2);
          const urbanBlend = Math.max(0, 1 - Math.max(dist - 75, 0) / 85);
          const gentleRoll =
            dist > 115
              ? (Math.sin(vx * 0.024) * Math.cos(vz * 0.022) * 3.5 + 1.8) *
                Math.min((dist - 115) / 90, 1)
              : 0;
          pos.setY(i, nearestY * urbanBlend - 0.08 + gentleRoll);

          const patch = 0.5 + 0.5 * Math.sin(vx * 0.045) * Math.cos(vz * 0.045);
          const grassMix = dist > 22 ? Math.min((dist - 22) / 55, 0.72) * patch : 0;
          tmpCol.copy(earthCol).lerp(grassCol, grassMix);
          colors[i * 3] = tmpCol.r;
          colors[i * 3 + 1] = tmpCol.g;
          colors[i * 3 + 2] = tmpCol.b;
        }

        g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        g.computeVertexNormals();
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
      }),
    []
  );

  const mat = useMemo(
    () =>
      getCachedStandardMaterial("terrain:earthV2", () =>
        new THREE.MeshToonMaterial({ vertexColors: true })
      ),
    []
  );

  return <mesh geometry={geo} material={mat} receiveShadow />;
}

/** Cobblestone side alleys branching left and right from the main pedestrian street */
function SideAlleyways() {
  const alleys = useMemo(() => {
    const us = [0.115, 0.29, 0.475, 0.675, 0.86];
    const out: { pos: [number, number, number]; yaw: number; side: number }[] = [];
    for (const u of us) {
      const yaw = trackYaw(u);
      for (const side of [-1, 1]) {
        const p = trackPoint(u, side * 19.5, 0.11);
        out.push({ pos: [p.x, p.y, p.z], yaw, side });
      }
    }
    return out;
  }, []);

  const alleyMat = useMemo(
    () =>
      getCachedStandardMaterial("alley:stone", () => {
        const tex = getStonePavementTexture("#BAAB96", 2, 6);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  return (
    <group>
      {alleys.map((a, i) => (
        <group key={i} position={a.pos} rotation-y={a.yaw}>
          <mesh rotation-x={-Math.PI / 2} material={alleyMat}>
            <planeGeometry args={[28, 4.4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StreetLightsAndUtilityPoles() {
  const lampCount = Math.floor(TRACK_LENGTH / 15);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);
  const lanternRef = useRef<THREE.InstancedMesh>(null);
  const elecPoleRef = useRef<THREE.InstancedMesh>(null);
  const crossArmRef = useRef<THREE.InstancedMesh>(null);

  const { lamps, elecPoles, wireGeos } = useMemo(() => {
    const lampArr: { u: number; mPole: THREE.Matrix4; mArm: THREE.Matrix4; mLantern: THREE.Matrix4 }[] = [];
    const elecArr: { mPole: THREE.Matrix4; mCross: THREE.Matrix4 }[] = [];
    const wireAnchorL: THREE.Vector3[] = [];
    const wireAnchorR: THREE.Vector3[] = [];
    const dummy = new THREE.Object3D();

    for (let i = 1; i < lampCount; i++) {
      const u = i / lampCount;
      if (u < 0.03 || u > 0.96) continue;
      const side = i % 2 === 0 ? 1 : -1;
      const lat = (isPlazaZone(u) ? 5.6 : 3.7) * side;
      const pos = trackPoint(u, lat, 0.16);
      const yaw = trackYaw(u);

      dummy.position.copy(pos);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      const mPole = dummy.matrix.clone();

      dummy.position.copy(pos).add(new THREE.Vector3(0, 4.15, 0));
      dummy.rotation.set(0, inwardRoadYaw(u, side as -1 | 1), 0);
      dummy.updateMatrix();
      const mArm = dummy.matrix.clone();

      const inward = trackPoint(u, lat - side * 0.65, 4.02);
      dummy.position.copy(inward);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      const mLantern = dummy.matrix.clone();

      lampArr.push({ u, mPole, mArm, mLantern });

      // Every second stop, add tall electrical utility pole near outer pavement
      if (i % 2 === 0 && !isPlazaZone(u)) {
        const ePos = trackPoint(u, side * 6.3, 0.16);
        dummy.position.copy(ePos);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        const mePole = dummy.matrix.clone();

        dummy.position.copy(ePos).add(new THREE.Vector3(0, 6.9, 0));
        dummy.rotation.set(0, yaw, 0);
        dummy.updateMatrix();
        const mCross = dummy.matrix.clone();
        elecArr.push({ mPole: mePole, mCross });

        const topPt = ePos.clone().add(new THREE.Vector3(0, 6.9, 0));
        if (side < 0) wireAnchorL.push(topPt);
        else wireAnchorR.push(topPt);
      }
    }

    const geos: THREE.BufferGeometry[] = [];
    let wireIdx = 0;
    for (const anchors of [wireAnchorL, wireAnchorR]) {
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (a.distanceTo(b) > 55) continue;
        const idx = wireIdx++;
        geos.push(
          getCachedStreetGeometry(`corridor:wire:${idx}`, () => {
            const mid = a.clone().lerp(b, 0.5);
            mid.y -= 0.9;
            const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
            return new THREE.TubeGeometry(curve, 10, 0.022, 4, false);
          })
        );
      }
    }

    return { lamps: lampArr, elecPoles: elecArr, wireGeos: geos };
  }, [lampCount]);

  const poleGeo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:poleGeo", () => {
        const g = new THREE.CylinderGeometry(0.06, 0.1, 4.2, 8);
        g.translate(0, 2.1, 0);
        return g;
      }),
    []
  );

  const elecPoleGeo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:elecPoleGeo", () => {
        const g = new THREE.CylinderGeometry(0.08, 0.13, 7.2, 7);
        g.translate(0, 3.6, 0);
        return g;
      }),
    []
  );

  const armGeo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:armGeo", () => {
        const g = new THREE.BoxGeometry(0.09, 0.09, 0.85);
        g.translate(0, 0, 0.35);
        return g;
      }),
    []
  );

  const lanternMat = useMemo(
    () =>
      getCachedStandardMaterial("corridor:lanternMat", () =>
        new THREE.MeshBasicMaterial({ toneMapped: false })
      ),
    []
  );
  const litCache = useMemo(() => new Uint8Array(lamps.length).fill(2), [lamps.length]);
  const warmLit = useMemo(() => new THREE.Color("#FFE299").multiplyScalar(1.35), []);
  const warmIdle = useMemo(() => new THREE.Color("#F6D49A").multiplyScalar(1.05), []);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  useLayoutEffect(() => {
    const poles = poleRef.current;
    const arms = armRef.current;
    const lanterns = lanternRef.current;
    if (poles && arms && lanterns) {
      const uLit = trackShaderUniforms.uLit.value;
      lamps.forEach((it, idx) => {
        poles.setMatrixAt(idx, it.mPole);
        arms.setMatrixAt(idx, it.mArm);
        lanterns.setMatrixAt(idx, it.mLantern);
        const on = it.u < uLit + 0.08 ? 1 : 0;
        litCache[idx] = on;
        lanterns.setColorAt(idx, on ? warmLit : warmIdle);
      });
      poles.instanceMatrix.needsUpdate = true;
      arms.instanceMatrix.needsUpdate = true;
      lanterns.instanceMatrix.needsUpdate = true;
      if (lanterns.instanceColor) lanterns.instanceColor.needsUpdate = true;
      poles.computeBoundingBox();
      poles.computeBoundingSphere();
      arms.computeBoundingBox();
      arms.computeBoundingSphere();
      lanterns.computeBoundingBox();
      lanterns.computeBoundingSphere();
    }

    if (elecPoleRef.current && crossArmRef.current && elecPoles.length > 0) {
      elecPoles.forEach((ep, idx) => {
        elecPoleRef.current!.setMatrixAt(idx, ep.mPole);
        crossArmRef.current!.setMatrixAt(idx, ep.mCross);
      });
      elecPoleRef.current.instanceMatrix.needsUpdate = true;
      crossArmRef.current.instanceMatrix.needsUpdate = true;
      elecPoleRef.current.computeBoundingBox();
      elecPoleRef.current.computeBoundingSphere();
      crossArmRef.current.computeBoundingBox();
      crossArmRef.current.computeBoundingSphere();
    }
  }, [lamps, elecPoles, litCache, warmLit, warmIdle]);

  useFrame(() => {
    const lanterns = lanternRef.current;
    if (!lanterns) return;

    let dirty = false;
    const uLit = trackShaderUniforms.uLit.value;
    lamps.forEach((it, idx) => {
      const on = it.u < uLit + 0.08 ? 1 : 0;
      if (litCache[idx] !== on) {
        litCache[idx] = on;
        lanterns.setColorAt(idx, on ? warmLit : warmIdle);
        dirty = true;
      }
    });
    if (dirty && lanterns.instanceColor) lanterns.instanceColor.needsUpdate = true;
  });

  const poleMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const concreteMat = getToonMaterial("#8B847C", { rim: false });

  return (
    <>
      <instancedMesh ref={poleRef} args={[poleGeo, poleMat, lamps.length]} frustumCulled={!debugCulling} />
      <instancedMesh ref={armRef} args={[armGeo, poleMat, lamps.length]} frustumCulled={!debugCulling} />
      <instancedMesh ref={lanternRef} args={[undefined, lanternMat, lamps.length]} frustumCulled={!debugCulling}>
        <dodecahedronGeometry args={[0.2, 0]} />
      </instancedMesh>
      {elecPoles.length > 0 && (
        <>
          <instancedMesh ref={elecPoleRef} args={[elecPoleGeo, concreteMat, elecPoles.length]} frustumCulled={!debugCulling} />
          <instancedMesh ref={crossArmRef} args={[undefined, poleMat, elecPoles.length]} frustumCulled={!debugCulling}>
            <boxGeometry args={[1.1, 0.1, 0.1]} />
          </instancedMesh>
        </>
      )}
      {wireGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={poleMat} />
      ))}
    </>
  );
}

function CurbsDrainsAndPlants() {
  const curbRef = useRef<THREE.InstancedMesh>(null);
  const drainRef = useRef<THREE.InstancedMesh>(null);
  const potRef = useRef<THREE.InstancedMesh>(null);
  const bushRef = useRef<THREE.InstancedMesh>(null);
  const blossomRef = useRef<THREE.InstancedMesh>(null);
  const debugCulling = useMemo(() => isDebugCullingEnabled(), []);

  const { curbs, drains, plants } = useMemo(() => {
    const rand = seededRandom(109);
    const curbList: { mat: THREE.Matrix4; color: THREE.Color }[] = [];
    const drainList: THREE.Matrix4[] = [];
    const plantList: {
      potMat: THREE.Matrix4;
      bushMat: THREE.Matrix4;
      blossomMat: THREE.Matrix4;
      basePos: THREE.Vector3;
      scale: number;
      phase: number;
    }[] = [];
    const dummy = new THREE.Object3D();

    const neutralCurb = new THREE.Color(STREET_PALETTE.curbStone);
    const wornCreamCurb = new THREE.Color("#DDD0BC");
    const accentCurb = new THREE.Color(STREET_PALETTE.terracotta);

    const curbSteps = Math.floor(TRACK_LENGTH / 2.6);
    for (let i = 0; i < curbSteps; i++) {
      const u = i / curbSteps;
      const yaw = trackYaw(u);
      for (const side of [-1, 1]) {
        const pos = trackPoint(u, 3.32 * side, 0.09);
        dummy.position.copy(pos);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        const col = isPlazaZone(u) && i % 2 === 0 ? accentCurb : i % 3 === 0 ? wornCreamCurb : neutralCurb;
        curbList.push({ mat: dummy.matrix.clone(), color: col });
      }
    }

    // Drainage gutter covers along the road edges
    const drainSteps = Math.floor(TRACK_LENGTH / 13);
    for (let i = 1; i < drainSteps; i++) {
      const u = i / drainSteps;
      const side = i % 2 === 0 ? 1 : -1;
      const pos = trackPoint(u, 2.86 * side, 0.018);
      dummy.position.copy(pos);
      dummy.rotation.set(0, trackYaw(u), 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      drainList.push(dummy.matrix.clone());
    }

    const plantSteps = Math.floor(TRACK_LENGTH / 10);
    for (let i = 2; i < plantSteps - 2; i++) {
      const u = i / plantSteps;
      if (rand() < 0.3) continue;
      const side = i % 2 === 0 ? 1 : -1;
      const lat = (isPlazaZone(u) ? 5.9 : 5.75) * side;
      const pos = trackPoint(u, lat, 0.16);
      const yaw = trackYaw(u);
      const s = 0.8 + rand() * 0.35;

      dummy.position.copy(pos).add(new THREE.Vector3(0, 0.24 * s, 0));
      dummy.rotation.set(0, yaw + rand() * 2, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      const potMat = dummy.matrix.clone();

      dummy.position.copy(pos).add(new THREE.Vector3(0, 0.72 * s, 0));
      dummy.scale.set(1.05 * s, 0.9 * s, 1.05 * s);
      dummy.updateMatrix();
      const bushMat = dummy.matrix.clone();

      dummy.position.copy(pos).add(new THREE.Vector3(0.12 * side, 0.98 * s, 0));
      dummy.scale.setScalar(0.4 * s);
      dummy.updateMatrix();
      const blossomMat = dummy.matrix.clone();

      plantList.push({
        potMat,
        bushMat,
        blossomMat,
        basePos: pos,
        scale: s,
        phase: rand() * 6.28,
      });
    }

    return { curbs: curbList, drains: drainList, plants: plantList };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const curbMesh = curbRef.current;
    const drainMesh = drainRef.current;
    const potMesh = potRef.current;
    const bushMesh = bushRef.current;
    const blossomMesh = blossomRef.current;
    if (!curbMesh || !drainMesh || !potMesh || !bushMesh || !blossomMesh) return;

    curbs.forEach((c, idx) => {
      curbMesh.setMatrixAt(idx, c.mat);
      curbMesh.setColorAt(idx, c.color);
    });
    curbMesh.instanceMatrix.needsUpdate = true;
    if (curbMesh.instanceColor) curbMesh.instanceColor.needsUpdate = true;
    curbMesh.computeBoundingBox();
    curbMesh.computeBoundingSphere();

    drains.forEach((m, idx) => drainMesh.setMatrixAt(idx, m));
    drainMesh.instanceMatrix.needsUpdate = true;
    drainMesh.computeBoundingBox();
    drainMesh.computeBoundingSphere();

    plants.forEach((p, idx) => {
      potMesh.setMatrixAt(idx, p.potMat);
      bushMesh.setMatrixAt(idx, p.bushMat);
      blossomMesh.setMatrixAt(idx, p.blossomMat);
    });
    potMesh.instanceMatrix.needsUpdate = true;
    bushMesh.instanceMatrix.needsUpdate = true;
    blossomMesh.instanceMatrix.needsUpdate = true;
    potMesh.computeBoundingBox();
    potMesh.computeBoundingSphere();
    bushMesh.computeBoundingBox();
    bushMesh.computeBoundingSphere();
    // Expand bush bounds slightly so wind sway never exceeds the cached frustum sphere
    bushMesh.boundingBox?.expandByScalar(0.15);
    if (bushMesh.boundingSphere) bushMesh.boundingSphere.radius += 0.15;
    blossomMesh.computeBoundingBox();
    blossomMesh.computeBoundingSphere();
  }, [curbs, drains, plants]);

  useFrame(() => {
    const bushMesh = bushRef.current;
    if (!bushMesh || envAnim.tier === "low" || envAnim.tierBlend <= 0.005) return;

    const t = envAnim.time;
    const amp = 0.04 * envAnim.windStrength;
    for (let idx = 0; idx < plants.length; idx++) {
      const p = plants[idx];
      const sway = Math.sin(t * 1.9 + p.phase) * amp;
      dummy.position.set(p.basePos.x + sway * envAnim.windDirX, p.basePos.y + 0.72 * p.scale, p.basePos.z + sway * envAnim.windDirZ);
      dummy.rotation.set(0, 0, -sway * 1.4);
      dummy.scale.set(1.05 * p.scale, 0.9 * p.scale, 1.05 * p.scale);
      dummy.updateMatrix();
      bushMesh.setMatrixAt(idx, dummy.matrix);
    }
    bushMesh.instanceMatrix.needsUpdate = true;
  });

  const whiteToon = getToonMaterial("#ffffff", { rim: false });
  const drainMat = getToonMaterial("#3B3734", { rim: false });
  const potMat = getToonMaterial(STREET_PALETTE.terracotta, { rim: false });
  const leafMat = getToonMaterial(STREET_PALETTE.leafGreen, { rim: false });
  const flowerMat = getToonMaterial(STREET_PALETTE.raniPink, { rim: false });

  return (
    <>
      <instancedMesh ref={curbRef} args={[undefined, whiteToon, curbs.length]} frustumCulled={!debugCulling}>
        <boxGeometry args={[0.26, 0.18, 1.25]} />
      </instancedMesh>
      <instancedMesh ref={drainRef} args={[undefined, drainMat, drains.length]} frustumCulled={!debugCulling}>
        <boxGeometry args={[0.48, 0.03, 0.9]} />
      </instancedMesh>
      <instancedMesh ref={potRef} args={[undefined, potMat, plants.length]} frustumCulled={!debugCulling}>
        <cylinderGeometry args={[0.3, 0.2, 0.48, 8]} />
      </instancedMesh>
      <instancedMesh ref={bushRef} args={[undefined, leafMat, plants.length]} frustumCulled={!debugCulling}>
        <dodecahedronGeometry args={[0.4, 1]} />
      </instancedMesh>
      <instancedMesh ref={blossomRef} args={[undefined, flowerMat, plants.length]} frustumCulled={!debugCulling}>
        <dodecahedronGeometry args={[0.32, 0]} />
      </instancedMesh>
    </>
  );
}

/** Selective heritage decorative tiles & rangoli ONLY at key landmarks & courtyards */
function PlazaTerraces() {
  const plazaMat = useMemo(
    () =>
      getCachedStandardMaterial("plaza:tile", () => {
        const tex = getTilePavementTexture(STREET_PALETTE.sandstone, STREET_PALETTE.terracotta, 6, 6);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const rangoliMatA = useMemo(
    () =>
      getCachedStandardMaterial("plaza:rangoliA", () => {
        const tex = getRangoliTexture(0);
        return new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          polygonOffset: true,
          polygonOffsetFactor: -3,
        });
      }),
    []
  );

  const rangoliMatB = useMemo(
    () =>
      getCachedStandardMaterial("plaza:rangoliB", () => {
        const tex = getRangoliTexture(1);
        return new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          polygonOffset: true,
          polygonOffsetFactor: -3,
        });
      }),
    []
  );

  const terraces = useMemo(
    () => [
      { u: LANDMARKS.start + 0.008, radius: 10.5, rangoliSize: 4.5, variant: 0, showRangoli: true },
      { u: 0.205, radius: 14.5, rangoliSize: 0, variant: 1, showRangoli: false },
      { u: LANDMARKS.fork, radius: 13.5, rangoliSize: 0, variant: 0, showRangoli: false },
      { u: LANDMARKS.pass - 0.015, radius: 19.5, rangoliSize: 8.2, variant: 1, showRangoli: true },
      { u: LANDMARKS.arena, radius: 18.0, rangoliSize: 0, variant: 0, showRangoli: false },
      { u: LANDMARKS.finish + 0.008, radius: 18.5, rangoliSize: 7.4, variant: 1, showRangoli: true },
    ],
    []
  );

  const rimMat = getToonMaterial(STREET_PALETTE.curbStone, { rim: false });

  return (
    <>
      {terraces.map((t, i) => {
        const pos = trackPoint(t.u, 0, -0.01);
        const yaw = trackYaw(t.u);
        return (
          <group key={i} position={pos} rotation-y={yaw}>
            <mesh position-y={-0.15} material={rimMat}>
              <cylinderGeometry args={[t.radius, t.radius + 0.35, 0.3, 16]} />
            </mesh>
            <mesh position-y={0.012} rotation-x={-Math.PI / 2} material={plazaMat}>
              <circleGeometry args={[t.radius - 0.25, 16]} />
            </mesh>
            {t.showRangoli && (
              <mesh
                position-y={0.025}
                rotation-x={-Math.PI / 2}
                material={t.variant === 0 ? rangoliMatA : rangoliMatB}
              >
                <planeGeometry args={[t.rangoliSize, t.rangoliSize]} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
}

/** Straight road/pavement extensions past Start (z=8..58) and Finish (z=-290..-345) so ends never look cut off */
function StreetEndExtensions({
  roadMat,
  pavementMat,
}: {
  roadMat: THREE.Material;
  pavementMat: THREE.Material;
}) {
  const curbMat = getToonMaterial(STREET_PALETTE.curbStone, { rim: false });
  return (
    <group>
      {/* Start avenue extension behind z=8 */}
      <group position={[0, 0, 33]}>
        <mesh rotation-x={-Math.PI / 2} material={roadMat} receiveShadow>
          <planeGeometry args={[6.5, 50]} />
        </mesh>
        {[-5.0, 5.0].map((x) => (
          <mesh key={x} position={[x, 0.08, 0]} material={pavementMat} receiveShadow>
            <boxGeometry args={[3.55, 0.16, 50]} />
          </mesh>
        ))}
        {[-3.32, 3.32].map((x) => (
          <mesh key={x} position={[x, 0.09, 0]} material={curbMat}>
            <boxGeometry args={[0.26, 0.18, 50]} />
          </mesh>
        ))}
      </group>

      {/* Finale avenue extension past z=-290 */}
      <group position={[0, 2, -318]}>
        <mesh rotation-x={-Math.PI / 2} material={roadMat} receiveShadow>
          <planeGeometry args={[6.5, 56]} />
        </mesh>
        {[-5.0, 5.0].map((x) => (
          <mesh key={x} position={[x, 0.08, 0]} material={pavementMat} receiveShadow>
            <boxGeometry args={[3.55, 0.16, 56]} />
          </mesh>
        ))}
        {[-3.32, 3.32].map((x) => (
          <mesh key={x} position={[x, 0.09, 0]} material={curbMat}>
            <boxGeometry args={[0.26, 0.18, 56]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Secondary paved streets parallel to the main street for deeper urban grid */
function SecondaryTownStreets({ roadMat }: { roadMat: THREE.Material }) {
  const streets = useMemo(() => {
    const out: { pos: [number, number, number]; yaw: number }[] = [];
    for (const u of [0.18, 0.48, 0.78]) {
      const yaw = trackYaw(u);
      for (const side of [-1, 1]) {
        const p = trackPoint(u, side * 34, 0.02);
        out.push({ pos: [p.x, p.y, p.z], yaw });
      }
    }
    return out;
  }, []);

  return (
    <group>
      {streets.map((s, i) => (
        <group key={i} position={s.pos} rotation-y={s.yaw}>
          <mesh rotation-x={-Math.PI / 2} material={roadMat}>
            <planeGeometry args={[4.6, 86]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function StreetCorridor() {
  const roadGeo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:roadGeo", () =>
        buildRibbonGeometry([[-3.25, 0, 3.25, 0, 1]], 640, 1, 0.14)
      ),
    []
  );
  const pavementGeo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:pavementGeo", () =>
        buildRibbonGeometry(
          [
            [-6.8, 0.16, -3.25, 0.16, 1],
            [3.25, 0.16, 6.8, 0.16, 1],
          ],
          640,
          1,
          0.18
        )
      ),
    []
  );
  const vergeGeo = useMemo(
    () =>
      getCachedStreetGeometry("corridor:vergeGeo", () =>
        buildRibbonGeometry(
          [
            [-18, 0.05, -6.8, 0.14, 1],
            [6.8, 0.14, 18, 0.05, 1],
          ],
          320,
          1,
          0.1
        )
      ),
    []
  );

  const roadMat = useMemo(
    () =>
      getCachedStandardMaterial("corridor:road", () => {
        const tex = getRoadTexture();
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const pavementMat = useMemo(
    () =>
      getCachedStandardMaterial("corridor:pavement", () => {
        const tex = getStonePavementTexture(STREET_PALETTE.pavementStone, 1, 1);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const vergeMat = getToonMaterial(STREET_PALETTE.earthGround, { rim: false });

  return (
    <group>
      <GroundedCityTerrain />
      <mesh geometry={roadGeo} material={roadMat} receiveShadow />
      <mesh geometry={pavementGeo} material={pavementMat} receiveShadow />
      <mesh geometry={vergeGeo} material={vergeMat} />
      <StreetEndExtensions roadMat={roadMat} pavementMat={pavementMat} />
      <SecondaryTownStreets roadMat={roadMat} />
      <SideAlleyways />
      <PlazaTerraces />
      <CurbsDrainsAndPlants />
      <StreetLightsAndUtilityPoles />
    </group>
  );
}
