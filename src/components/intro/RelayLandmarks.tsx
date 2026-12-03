"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import {
  CHAPTERS,
  LANDMARKS,
  PALETTE,
  rangeProgress,
  storyState,
} from "@/lib/storyState";
import {
  createTrackFrame,
  getGlowMaterial,
  getToonMaterial,
  sampleTrackFrame,
  seededRandom,
  skyState,
  trackPoint,
  trackYaw,
} from "./RelayTrack";

const getChapter = (id: string) => CHAPTERS.find((c) => c.id === id)!;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const chapterEase = (from: number, to: number) => () =>
  easeOutCubic(rangeProgress(storyState.p, from, to));

function StartGate() {
  const u = LANDMARKS.start + 0.008;
  const pos = useMemo(() => trackPoint(u, 0, 0), [u]);
  const yaw = useMemo(() => trackYaw(u), [u]);
  const lineMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(PALETTE.cream).multiplyScalar(1.5),
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    []
  );

  useEffect(() => () => lineMat.dispose(), [lineMat]);

  return (
    <group position={pos} rotation-y={yaw}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} material={lineMat}>
        <planeGeometry args={[3.4, 0.22]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[2.3 * side, 1.3, 0]}
          material={getToonMaterial(PALETTE.cream)}
        >
          <cylinderGeometry args={[0.12, 0.16, 2.6, 8]} />
          <Outlines thickness={0.035} color={PALETTE.ink} />
        </mesh>
      ))}
      <mesh position={[0, 2.62, 0]} material={getGlowMaterial(PALETTE.crimsonHot, 2.2)}>
        <boxGeometry args={[4.75, 0.12, 0.12]} />
      </mesh>
    </group>
  );
}

function IdeaSparks() {
  const { size } = useThree();
  const { geo, mat } = useMemo(() => {
    const rand = seededRandom(11);
    const count = 1400;
    const positions = new Float32Array(count * 3);
    const delays = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const origin = trackPoint(0.14, 0, 0);
    const palette = [
      new THREE.Color(PALETTE.sun),
      new THREE.Color("#ff8fae"),
      new THREE.Color(PALETTE.teal),
      new THREE.Color("#ffe7b0"),
    ];

    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const dist = 30 + 220 * Math.pow(rand(), 0.6);
      positions.set(
        [origin.x + Math.cos(a) * dist, -46, origin.z + Math.sin(a) * dist * 1.2],
        i * 3
      );
      delays[i] = rand();
      seeds[i] = rand();
      const c = palette[Math.floor(rand() * palette.length)];
      colors.set([c.r, c.g, c.b], i * 3);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aDelay", new THREE.BufferAttribute(delays, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uT: { value: 0 },
        uTarget: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uPx: { value: 1 },
      },
      vertexShader: `
        attribute float aDelay;
        attribute float aSeed;
        attribute vec3 aColor;
        uniform float uT, uTime, uPx;
        uniform vec3 uTarget;
        varying vec3 vColor;
        varying float vA;
        void main() {
          float t = clamp(uT * 1.6 - aDelay * 0.6, 0.0, 1.0);
          float e = t * t * (3.0 - 2.0 * t);
          vec3 a = position;
          vec3 b = uTarget + vec3(sin(aSeed * 40.0 + uTime * 3.0), cos(aSeed * 31.0 + uTime * 2.0), sin(aSeed * 17.0)) * (1.0 - e) * 0.6;
          vec3 mid = mix(a, b, 0.5) + vec3((aSeed - 0.5) * 30.0, 38.0 + aSeed * 22.0, 0.0);
          vec3 p = mix(mix(a, mid, e), mix(mid, b, e), e);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float arrive = smoothstep(0.92, 1.0, t);
          float rising = step(0.001, t);
          vA = (1.0 - arrive) * mix(0.0, 1.0, rising);
          vColor = aColor;
          gl_PointSize = min((1.0 + aSeed * 2.2) * uPx * (55.0 / -mv.z) * (0.6 + 0.4 * rising), 14.0 * uPx);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vColor * 2.6, a * vA);
        }
      `,
    });

    return { geo: g, mat: m };
  }, []);

  const idea = getChapter("idea");

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    mat.uniforms.uT.value = rangeProgress(storyState.p, idea.from - 0.02, idea.to - 0.03);
    mat.uniforms.uTarget.value.copy(storyState.baton);
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uPx.value = Math.min(window.devicePixelRatio, 1.75) * (size.height / 900);
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

function NeuralMonument() {
  const pos = useMemo(() => trackPoint(LANDMARKS.fork, -12, 6), []);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const layers = [4, 7, 7, 5, 2];

  const { pts, lineGeo, pulseGeo, edges } = useMemo(() => {
    const rand = seededRandom(5);
    const allPts: THREE.Vector3[] = [];
    const grouped: THREE.Vector3[][] = [];

    layers.forEach((count, li) => {
      const col: THREE.Vector3[] = [];
      for (let i = 0; i < count; i++) {
        const v = new THREE.Vector3(
          (li - (layers.length - 1) / 2) * 3.6,
          (i - (count - 1) / 2) * 1.55 + (rand() - 0.5) * 0.4,
          (rand() - 0.5) * 2.4
        );
        col.push(v);
        allPts.push(v);
      }
      grouped.push(col);
    });

    const segs: number[] = [];
    const edgeList: [THREE.Vector3, THREE.Vector3][] = [];
    for (let l = 0; l < grouped.length - 1; l++) {
      for (const a of grouped[l]) {
        for (const b of grouped[l + 1]) {
          if (rand() < 0.7) {
            segs.push(a.x, a.y, a.z, b.x, b.y, b.z);
            edgeList.push([a, b]);
          }
        }
      }
    }

    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(180), 3));
    return { pts: allPts, lineGeo: lg, pulseGeo: pg, edges: edgeList };
  }, []);

  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(PALETTE.crimsonHot).multiplyScalar(1.4),
        transparent: true,
        opacity: 0,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );
  const pulseMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color("#ffd0dc").multiplyScalar(3),
        size: 0.35,
        transparent: true,
        opacity: 0,
        toneMapped: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );
  const nodeMat = getGlowMaterial(PALETTE.sun, 1.9);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tracks = getChapter("tracks");
  const getEase = useMemo(() => chapterEase(tracks.from - 0.05, tracks.from + 0.05), [tracks]);
  const pulses = useMemo(() => {
    const rand = seededRandom(9);
    return Array.from({ length: 60 }, (_, i) => ({
      edgeIdx: i % edges.length,
      offset: rand(),
    }));
  }, [edges.length]);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      pulseGeo.dispose();
      lineMat.dispose();
      pulseMat.dispose();
    };
  }, [lineGeo, pulseGeo, lineMat, pulseMat]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const vis = getEase();
    const inst = nodesRef.current;
    const grp = groupRef.current;
    if (!inst || !grp) return;
    grp.visible = vis > 0.001;
    if (!grp.visible) return;

    pts.forEach((p, idx) => {
      dummy.position.copy(p);
      dummy.position.y += 0.12 * Math.sin(1.3 * t + idx);
      const pulse = 1 + 0.25 * Math.max(0, Math.sin(3 * t - 0.6 * p.x));
      const scale = easeOutCubic(Math.min(Math.max(1.8 * vis - (idx / pts.length) * 0.8, 0), 1)) * pulse;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;

    lineMat.opacity = 0.55 * vis;
    pulseMat.opacity = vis;
    const posAttr = pulseGeo.attributes.position as THREE.BufferAttribute;
    pulses.forEach((pl, idx) => {
      const [a, b] = edges[pl.edgeIdx];
      let f = (0.6 * t + pl.offset) % 1;
      if (f < 0.02) pl.edgeIdx = (pl.edgeIdx + 7) % edges.length;
      f *= f;
      posAttr.setXYZ(
        idx,
        a.x + (b.x - a.x) * f,
        a.y + (b.y - a.y) * f,
        a.z + (b.z - a.z) * f
      );
    });
    posAttr.needsUpdate = true;
  });

  return (
    <group ref={groupRef} position={pos} rotation-y={trackYaw(LANDMARKS.fork)}>
      <instancedMesh ref={nodesRef} args={[undefined, nodeMat, pts.length]}>
        <icosahedronGeometry args={[0.32, 1]} />
      </instancedMesh>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <points geometry={pulseGeo} material={pulseMat} />
    </group>
  );
}

function ChainMonument() {
  const u = LANDMARKS.fork + 0.012;
  const pos = useMemo(() => trackPoint(u, 12, 5.5), [u]);
  const groupRef = useRef<THREE.Group>(null);
  const blockRefs = useRef<(THREE.Group | null)[]>([]);
  const tracks = getChapter("tracks");
  const getEase = useMemo(() => chapterEase(tracks.from - 0.03, tracks.from + 0.08), [tracks]);
  const edgeGlow = useMemo(() => new THREE.Color(PALETTE.teal).multiplyScalar(2.6), []);
  const ringMat = getGlowMaterial(PALETTE.sun, 2.2);
  const coreMat = getGlowMaterial(PALETTE.teal, 1.8);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const vis = getEase();
    const grp = groupRef.current;
    if (!grp) return;
    grp.visible = vis > 0.001;
    if (!grp.visible) return;

    grp.rotation.y = trackYaw(u) - Math.PI / 2 + 0.12 * Math.sin(0.25 * t);
    blockRefs.current.forEach((b, i) => {
      if (!b) return;
      const s = easeOutCubic(Math.min(Math.max(1.7 * vis - (i / 7) * 0.7, 0), 1));
      b.scale.setScalar(s);
      b.position.set((i - 3) * 2.5, 0.9 * Math.sin(0.9 * i + 0.8 * t), 0);
      b.rotation.z = 0.6 * t + 0.5 * i;
    });
  });

  return (
    <group ref={groupRef} position={pos}>
      {Array.from({ length: 7 }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            blockRefs.current[i] = el;
          }}
        >
          <mesh material={getToonMaterial(PALETTE.navySoft)} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.95, 0.95, 0.34, 6]} />
            <Outlines thickness={0.05} color={edgeGlow} toneMapped={false} />
          </mesh>
          <mesh material={coreMat} position-z={0.18} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.42, 0.42, 0.02, 6]} />
          </mesh>
          <mesh material={coreMat} position-z={-0.18} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.42, 0.42, 0.02, 6]} />
          </mesh>
          {i < 6 && (
            <mesh material={ringMat} position-x={1.25} rotation-y={Math.PI / 2}>
              <torusGeometry args={[0.32, 0.07, 8, 18]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function TrackBranches() {
  const geos = useMemo(() => {
    const buildTube = (side: -1 | 1, end: THREE.Vector3) => {
      const start = trackPoint(LANDMARKS.fork - 0.055, 1.7 * side, 0.05);
      const mid = trackPoint(LANDMARKS.fork - 0.03, 6 * side, 1.2);
      const target = end.clone().add(new THREE.Vector3(0, -2.5, 0));
      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([start, mid, target]),
        60,
        0.07,
        6,
        false
      );
    };
    return [
      buildTube(-1, trackPoint(LANDMARKS.fork, -12, 6)),
      buildTube(1, trackPoint(LANDMARKS.fork + 0.012, 12, 5.5)),
    ];
  }, []);

  const mats = useMemo(
    () =>
      [PALETTE.crimsonHot, PALETTE.teal].map(
        (hex) =>
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(hex).multiplyScalar(2.4),
            toneMapped: false,
            transparent: true,
            opacity: 0,
          })
      ),
    []
  );

  const tracks = getChapter("tracks");

  useEffect(() => {
    return () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    };
  }, [geos, mats]);

  useFrame(() => {
    const r = rangeProgress(storyState.p, tracks.from - 0.06, tracks.from + 0.02);
    mats.forEach((m) => {
      m.opacity = r;
    });
    geos.forEach((g) => {
      const count = g.index ? g.index.count : 0;
      g.setDrawRange(0, 6 * Math.floor((count * r) / 6));
    });
  });

  return (
    <>
      <mesh geometry={geos[0]} material={mats[0]} />
      <mesh geometry={geos[1]} material={mats[1]} />
    </>
  );
}

function ShortlistCrowd() {
  const litRef = useRef<THREE.InstancedMesh>(null);
  const fadeRef = useRef<THREE.InstancedMesh>(null);
  const idleHidden = useRef(false);

  const figureGeo = useMemo(() => {
    const body = new THREE.CapsuleGeometry(0.2, 0.36, 3, 8);
    body.translate(0, 0.42, 0);
    const head = new THREE.SphereGeometry(0.2, 10, 8);
    head.translate(0, 0.98, 0);
    const parts = [body.toNonIndexed(), head.toNonIndexed()];
    body.dispose();
    head.dispose();

    const totalLen = parts.reduce((acc, g) => acc + g.attributes.position.array.length, 0);
    const pos = new Float32Array(totalLen);
    const norm = new Float32Array(totalLen);
    let offset = 0;
    for (const part of parts) {
      pos.set(part.attributes.position.array, offset);
      norm.set(part.attributes.normal.array, offset);
      offset += part.attributes.position.array.length;
      part.dispose();
    }

    const merged = new THREE.BufferGeometry();
    merged.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    merged.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
    return merged;
  }, []);

  const crowd = useMemo(() => {
    const rand = seededRandom(23);
    const frame = createTrackFrame();
    const list: { p: THREE.Vector3; yaw: number; ph: number; d: number }[] = [];
    const center = trackPoint(LANDMARKS.pass - 0.035, 0, 0);

    while (list.length < 560) {
      sampleTrackFrame(LANDMARKS.pass - 0.085 + 0.06 * rand(), frame);
      const side = rand() < 0.5 ? -1 : 1;
      const dist = side * (3.2 + 12 * Math.pow(rand(), 0.8));
      const p = frame.pos.clone().addScaledVector(frame.right, dist);
      if (Math.hypot(p.x - center.x, p.z - center.z) > 17) continue;
      p.y = center.y - 0.55;
      list.push({
        p,
        yaw: Math.atan2(-side * frame.right.x, -side * frame.right.z),
        ph: rand() * 6,
        d: rand(),
      });
    }
    return list;
  }, []);

  const litMat = getToonMaterial(PALETTE.sun, { emissive: PALETTE.sun, glow: 0.0001 });
  const dimMat = getToonMaterial("#8a6f7a");
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pass = getChapter("pass");

  useEffect(() => () => figureGeo.dispose(), [figureGeo]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const appear = rangeProgress(storyState.p, pass.from - 0.08, pass.from - 0.02);
    const hidden = appear === 0 || storyState.p > pass.to + 0.06;
    if (hidden && idleHidden.current) return;
    idleHidden.current = hidden;

    const fadeOthers = rangeProgress(storyState.p, pass.from + 0.01, pass.from + 0.08);
    const bounce = rangeProgress(storyState.p, pass.from + 0.06, pass.from + 0.1);
    litMat.emissiveIntensity = 1.6 * bounce;

    const litMesh = litRef.current;
    const fadeMesh = fadeRef.current;
    if (!litMesh || !fadeMesh) return;

    crowd.forEach((c, idx) => {
      const isFinalist = idx < 150;
      const drop = isFinalist
        ? 0
        : easeOutCubic(Math.min(Math.max(1.6 * fadeOthers - 0.6 * c.d, 0), 1));
      const hop = isFinalist
        ? 0.35 * Math.abs(Math.sin(5 * t + c.ph)) * bounce
        : 0.08 * Math.abs(Math.sin(3 * t + c.ph));

      dummy.position.copy(c.p);
      dummy.position.y += hop - 1.2 * drop;
      dummy.rotation.set(0, c.yaw, 0);
      dummy.scale.setScalar(Math.max(easeOutCubic(appear) * (1 - drop), 0.0001));
      dummy.updateMatrix();
      if (isFinalist) litMesh.setMatrixAt(idx, dummy.matrix);
      else fadeMesh.setMatrixAt(idx - 150, dummy.matrix);
    });

    litMesh.instanceMatrix.needsUpdate = true;
    fadeMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={litRef} args={[figureGeo, litMat, 150]} frustumCulled={false} />
      <instancedMesh ref={fadeRef} args={[figureGeo, dimMat, 410]} frustumCulled={false} />
    </>
  );
}

function SprintArena() {
  const u = LANDMARKS.arena;
  const pos = useMemo(() => trackPoint(u, 0, 0), [u]);
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  const hourRef = useRef<THREE.Group>(null);
  const minRef = useRef<THREE.Group>(null);
  const screensRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const sprint = getChapter("sprint");

  const screenMaterials = useMemo(() => {
    return Array.from({ length: 6 }, (_, idx) => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 160;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#0d0a1c";
      ctx.fillRect(0, 0, 256, 160);
      ctx.fillStyle = "#1c1636";
      ctx.fillRect(0, 0, 256, 16);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((dot, j) => {
        ctx.fillStyle = dot;
        ctx.beginPath();
        ctx.arc(10 + 12 * j, 8, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      const rand = seededRandom(idx + 3);
      const colors = ["#ff6b8b", "#f5b000", "#5aa7a7", "#f6f0e8", "#9b8cff"];
      for (let y = 26; y < 154; y += 11) {
        let x = 10 + 12 * Math.floor(4 * rand());
        const tokens = 1 + Math.floor(4 * rand());
        for (let k = 0; k < tokens && x < 240; k++) {
          const w = 14 + 50 * rand();
          ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
          ctx.globalAlpha = 0.85;
          ctx.fillRect(x, y, w, 5);
          x += w + 7;
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshBasicMaterial({
        map: tex,
        toneMapped: false,
        side: THREE.DoubleSide,
        color: new THREE.Color(1.3, 1.3, 1.3),
      });
    });
  }, []);

  const tickMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(PALETTE.crimsonHot).multiplyScalar(2),
        toneMapped: false,
      }),
    []
  );
  const onColor = useMemo(() => new THREE.Color(PALETTE.sun).multiplyScalar(3), []);
  const offColor = useMemo(() => new THREE.Color("#3a2440"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lastStep = useRef(-1);

  useEffect(() => {
    return () => {
      screenMaterials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      tickMat.dispose();
      ringMat.dispose();
    };
  }, [screenMaterials, tickMat, ringMat]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const progress = 30 * rangeProgress(storyState.p, sprint.from + 0.01, sprint.to - 0.01);
    const ticks = ticksRef.current;

    if (ticks) {
      const litCount = Math.floor(progress + 0.001);
      if (litCount !== lastStep.current) {
        for (let i = 0; i < 30; i++) {
          if (lastStep.current === -1) {
            const a = (i / 30) * Math.PI * 2;
            dummy.position.set(6.45 * Math.sin(a), 6.45 * Math.cos(a), 0);
            dummy.rotation.set(0, 0, -a);
            dummy.scale.set(1, i % 5 === 0 ? 1.7 : 1, 1);
            dummy.updateMatrix();
            ticks.setMatrixAt(i, dummy.matrix);
          }
          ticks.setColorAt(i, i < litCount ? onColor : offColor);
        }
        ticks.instanceMatrix.needsUpdate = true;
        if (ticks.instanceColor) ticks.instanceColor.needsUpdate = true;
        lastStep.current = litCount;
      }
    }

    if (hourRef.current) hourRef.current.rotation.z = -(progress / 12) * Math.PI * 2;
    if (minRef.current) minRef.current.rotation.z = -progress * Math.PI * 2;
    if (screensRef.current) screensRef.current.rotation.y = 0.12 * t;
    if (ringRef.current) {
      ringMat.color
        .set(PALETTE.crimsonHot)
        .lerp(tempColor.set(PALETTE.sun), progress / 30)
        .multiplyScalar(2 + 0.3 * Math.sin(3 * t));
    }
  });

  return (
    <group position={pos} rotation-y={trackYaw(u)}>
      <group position-y={7.4}>
        <mesh ref={ringRef} material={ringMat}>
          <torusGeometry args={[7.2, 0.28, 12, 96]} />
        </mesh>
        <mesh material={getToonMaterial("#1d1238")}>
          <torusGeometry args={[7.75, 0.32, 10, 96]} />
          <Outlines thickness={0.04} color={PALETTE.ink} />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, tickMat, 30]}>
          <boxGeometry args={[0.16, 0.7, 0.16]} />
        </instancedMesh>
        <group ref={hourRef}>
          <mesh material={getGlowMaterial(PALETTE.cream, 1.6)} position-y={1.9}>
            <boxGeometry args={[0.22, 3.8, 0.12]} />
          </mesh>
        </group>
        <group ref={minRef}>
          <mesh material={getGlowMaterial(PALETTE.sun, 2.4)} position-y={2.6}>
            <boxGeometry args={[0.12, 5.2, 0.1]} />
          </mesh>
        </group>
        <mesh material={getGlowMaterial(PALETTE.sun, 3)}>
          <sphereGeometry args={[0.4, 16, 12]} />
        </mesh>
      </group>

      <group ref={screensRef} position-y={5}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const r = 13 + (i % 3) * 2.5;
          return (
            <group
              key={i}
              position={[Math.cos(a) * r, 3.2 * Math.sin(1.7 * i), Math.sin(a) * r]}
              rotation-y={-a + Math.PI / 2}
            >
              <mesh material={screenMaterials[i % screenMaterials.length]}>
                <planeGeometry args={[3.2, 2]} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function ProceduralTrophy() {
  const latheGeo = useMemo(() => {
    const profile = [
      [0, 0],
      [0.9, 0],
      [0.9, 0.25],
      [0.35, 0.35],
      [0.22, 0.9],
      [0.3, 1.2],
      [0.95, 1.6],
      [1.05, 2.6],
      [0.95, 2.62],
      [0, 2.62],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(profile, 24);
  }, []);

  const ref = useRef<THREE.Group>(null);
  useEffect(() => () => latheGeo.dispose(), [latheGeo]);

  useFrame(({ clock }) => {
    if (ref.current && !storyState.reduced) {
      ref.current.rotation.y = 0.6 * clock.elapsedTime;
    }
  });

  const gold = getToonMaterial(PALETTE.sun, { emissive: PALETTE.sun, glow: 0.35 });

  return (
    <group ref={ref}>
      <mesh geometry={latheGeo} material={gold}>
        <Outlines thickness={0.05} color={PALETTE.ink} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[1.15 * side, 2, 0]}
          rotation-y={side > 0 ? 0 : Math.PI}
          material={gold}
        >
          <torusGeometry args={[0.38, 0.09, 8, 16, 1.2 * Math.PI]} />
          <Outlines thickness={0.04} color={PALETTE.ink} />
        </mesh>
      ))}
      <mesh material={getGlowMaterial("#fff3c4", 3)} position-y={2.95}>
        <octahedronGeometry args={[0.32, 0]} />
      </mesh>
    </group>
  );
}

function ConfettiBurst() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(() => {
    const rand = seededRandom(77);
    const colors = [
      PALETTE.sun,
      PALETTE.crimsonHot,
      PALETTE.teal,
      PALETTE.cream,
      PALETTE.blush,
      PALETTE.navySoft,
    ].map((c) => new THREE.Color(c).multiplyScalar(1.6));

    return Array.from({ length: 420 }, () => ({
      v: new THREE.Vector3((rand() - 0.5) * 22, 10 + 16 * rand(), (rand() - 0.5) * 22),
      spin: new THREE.Vector3(8 * rand(), 8 * rand(), 8 * rand()),
      c: colors[Math.floor(rand() * colors.length)],
      d: rand(),
    }));
  }, []);

  const origin = useMemo(() => trackPoint(LANDMARKS.finish, 0, 6), []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }),
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colored = useRef(false);
  const hidden = useRef(false);
  const finish = getChapter("finish");

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }) => {
    const inst = ref.current;
    if (!inst) return;
    const u = 9 * rangeProgress(storyState.p, finish.from + 0.07, finish.to);
    if (u === 0 && hidden.current) return;
    hidden.current = u === 0;
    const t = clock.elapsedTime;

    particles.forEach((pt, idx) => {
      const r = Math.max(u - 0.5 * pt.d, 0);
      const decay = 1 - Math.exp(-1.4 * r);
      dummy.position.set(
        origin.x + (pt.v.x / 1.4) * decay,
        origin.y + (pt.v.y / 1.4) * decay - 0.8 * r * r + 0.1 * Math.sin(3 * t + idx) * r,
        origin.z + (pt.v.z / 1.4) * decay
      );
      dummy.rotation.set(pt.spin.x * t, pt.spin.y * t, pt.spin.z * t);
      dummy.scale.setScalar(r > 0 && r < 8.5 ? 1 : 0.0001);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      if (!colored.current) inst.setColorAt(idx, pt.c);
    });
    colored.current = true;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, mat, 420]} frustumCulled={false}>
      <planeGeometry args={[0.22, 0.34]} />
    </instancedMesh>
  );
}

function FinishGate() {
  const u = LANDMARKS.finish;
  const pos = useMemo(() => trackPoint(u, 0, 0), [u]);
  const trophyPos = useMemo(() => trackPoint(u + 0.004, -4.4, -0.2), [u]);

  const checkerTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 32;
    const ctx = canvas.getContext("2d")!;
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < 4; y++) {
        ctx.fillStyle = (x + y) % 2 ? PALETTE.ink : PALETTE.paper;
        ctx.fillRect(x * 8, y * 8, 8, 8);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }, []);

  const bannerMat = useMemo(() => new THREE.MeshBasicMaterial({ map: checkerTex }), [checkerTex]);
  const stripMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: checkerTex,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [checkerTex]
  );

  useEffect(() => {
    return () => {
      checkerTex.dispose();
      bannerMat.dispose();
      stripMat.dispose();
    };
  }, [checkerTex, bannerMat, stripMat]);

  return (
    <>
      <group position={pos} rotation-y={trackYaw(u)}>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[2.3 * side, 2.6, 0]}
            material={getToonMaterial(PALETTE.crimson)}
          >
            <cylinderGeometry args={[0.24, 0.3, 5.2, 10]} />
            <Outlines thickness={0.04} color={PALETTE.ink} />
          </mesh>
        ))}
        <mesh position={[0, 5, 0]} material={bannerMat}>
          <boxGeometry args={[5.4, 0.9, 0.25]} />
          <Outlines thickness={0.04} color={PALETTE.ink} />
        </mesh>
        <mesh position={[0, 5.55, 0]} material={getGlowMaterial(PALETTE.sun, 2.8)}>
          <boxGeometry args={[5.6, 0.08, 0.3]} />
        </mesh>
        <mesh position={[0, 4.45, 0]} material={getGlowMaterial(PALETTE.sun, 2.8)}>
          <boxGeometry args={[5.6, 0.08, 0.3]} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.02} material={stripMat}>
          <planeGeometry args={[3.4, 0.8]} />
        </mesh>
      </group>

      <group position={trophyPos}>
        <mesh material={getToonMaterial("#2a1118")} position-y={0.5}>
          <cylinderGeometry args={[1.2, 1.4, 1, 8]} />
          <Outlines thickness={0.04} color={PALETTE.ink} />
        </mesh>
        <group position-y={1}>
          <ProceduralTrophy />
        </group>
      </group>

      <ConfettiBurst />
    </>
  );
}

export default function RelayLandmarks() {
  const finishLightRef = useRef<THREE.PointLight>(null);
  const finishPos = useMemo(() => trackPoint(LANDMARKS.finish + 0.02, 0, 5), []);

  useFrame(() => {
    if (finishLightRef.current) {
      finishLightRef.current.intensity = 40 * skyState.dawn;
    }
  });

  return (
    <>
      <StartGate />
      <IdeaSparks />
      <TrackBranches />
      <NeuralMonument />
      <ChainMonument />
      <ShortlistCrowd />
      <SprintArena />
      <FinishGate />
      <pointLight
        ref={finishLightRef}
        position={finishPos}
        color={PALETTE.sun}
        distance={30}
      />
    </>
  );
}
