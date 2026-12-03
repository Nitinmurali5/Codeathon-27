"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  PALETTE,
  sampleCurve,
  storyState,
} from "@/lib/storyState";
import {
  TRACK_LENGTH,
  createTrackFrame,
  getToonMaterial,
  rimUniforms,
  sampleTrackFrame,
  seededRandom,
  skyState,
  trackPoint,
  trackShaderUniforms,
  trackYaw,
} from "./RelayTrack";

const SKY_STOPS: ReadonlyArray<
  readonly [number, string, string, string, string, string]
> = [
  [0, "#0e0824", "#6e1838", "#12061a", "#ff6a3d", "#ff5a7a"],
  [0.18, "#0b0a26", "#45123a", "#0a0614", "#ff6a3d", "#ff5a7a"],
  [0.38, "#060a24", "#16225e", "#05060f", "#ff6a3d", "#7fd6e0"],
  [0.6, "#08071c", "#2c1346", "#06040d", "#ff6a3d", "#ff7a9a"],
  [0.76, "#0d0b2e", "#5a1a4e", "#0a0514", "#ff8a4a", "#ff8a6a"],
  [0.88, "#1d2c70", "#e45a6a", "#2a0f2a", "#ffb04a", "#ffb36a"],
  [1, "#3556b0", "#ffbf72", "#4a2040", "#fff1c8", "#ffd08a"],
];

const colorA = new THREE.Color();
const colorB = new THREE.Color();
const lightOffset = new THREE.Vector3();

function updateAtmosphere(p: number) {
  let idx = 0;
  while (idx < SKY_STOPS.length - 2 && p > SKY_STOPS[idx + 1][0]) idx++;
  const stopA = SKY_STOPS[idx];
  const stopB = SKY_STOPS[idx + 1];
  const t = THREE.MathUtils.smoothstep(p, stopA[0], stopB[0]);

  const blend = (target: THREE.Color, colIndex: 1 | 2 | 3 | 4 | 5) => {
    target.copy(colorA.set(stopA[colIndex])).lerp(colorB.set(stopB[colIndex]), t);
  };

  blend(skyState.top, 1);
  blend(skyState.horizon, 2);
  blend(skyState.bottom, 3);
  blend(skyState.sun, 4);
  blend(rimUniforms.uRimColor.value, 5);

  const sunElev = sampleCurve(
    [
      [0, -0.012],
      [0.12, -0.2],
      [0.8, -0.2],
      [0.9, 0],
      [1, 0.1],
    ],
    p
  );
  const sunZ = p < 0.5 ? 1 : -1;
  skyState.sunDir.set(sunZ > 0 ? 0.15 : 0.2, sunElev, sunZ).normalize();
  skyState.dawn = THREE.MathUtils.smoothstep(p, 0.82, 1);
  skyState.night = 1 - skyState.dawn;
}

function SkyDome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: skyState.top },
          uHor: { value: skyState.horizon },
          uBot: { value: skyState.bottom },
          uSun: { value: skyState.sun },
          uSunDir: { value: skyState.sunDir },
          uMoonDir: { value: skyState.moonDir },
          uNight: { value: 1 },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * p;
            gl_Position.z = gl_Position.w;
          }
        `,
        fragmentShader: `
          uniform vec3 uTop, uHor, uBot, uSun, uSunDir, uMoonDir;
          uniform float uNight;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 col = h > 0.0
              ? mix(uHor, uTop, pow(smoothstep(0.0, 0.65, h), 0.7))
              : mix(uHor, uBot, smoothstep(0.0, -0.25, h));
            float s = max(dot(d, normalize(uSunDir)), 0.0);
            col += uSun * (pow(s, 5.0) * 0.28 + pow(s, 80.0) * 0.6);
            col += uSun * smoothstep(0.99955, 0.9998, s) * 2.2;
            float m = max(dot(d, normalize(uMoonDir)), 0.0);
            col += vec3(1.0, 0.95, 0.85) * smoothstep(0.99935, 0.9996, m) * 2.2 * uNight;
            col += vec3(0.6, 0.55, 0.8) * pow(m, 200.0) * 0.35 * uNight;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );

  const meshRef = useRef<THREE.Mesh>(null);
  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ camera }) => {
    meshRef.current?.position.copy(camera.position);
    mat.uniforms.uNight.value = skyState.night;
  });

  return (
    <mesh ref={meshRef} material={mat} renderOrder={-10}>
      <sphereGeometry args={[900, 32, 20]} />
    </mesh>
  );
}

function Starfield() {
  const { geo, mat } = useMemo(() => {
    const rand = seededRandom(7);
    const count = 1800;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const phi = rand() * Math.PI * 2;
      const y = 0.04 + 0.96 * Math.pow(rand(), 0.8);
      const r = Math.sqrt(1 - y * y);
      const dist = 620 + rand() * 80;
      positions.set(
        [Math.cos(phi) * r * dist, y * dist, Math.sin(phi) * r * dist],
        i * 3
      );
      seeds[i] = rand();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {
        uOpacity: { value: 1 },
        uTime: { value: 0 },
        uPx: { value: 1 },
      },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime, uPx;
        varying float vTwinkle;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vTwinkle = 0.6 + 0.4 * sin(uTime * (1.2 + aSeed * 2.4) + aSeed * 30.0);
          gl_PointSize = (1.6 + aSeed * 2.4) * uPx;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vTwinkle;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vec3(1.0, 0.95, 0.9) * 1.4, a * uOpacity * vTwinkle);
        }
      `,
    });

    return { geo: geometry, mat: material };
  }, []);

  const pointsRef = useRef<THREE.Points>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ camera, clock }) => {
    pointsRef.current?.position.copy(camera.position);
    mat.uniforms.uOpacity.value = skyState.night * skyState.night;
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uPx.value = dpr;
  });

  return (
    <points
      ref={pointsRef}
      geometry={geo}
      material={mat}
      frustumCulled={false}
      renderOrder={-9}
    />
  );
}

function CityFloor() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        fog: false,
        uniforms: {
          uBase: { value: new THREE.Color() },
          uHor: { value: skyState.horizon },
          uLights: { value: 1 },
          uTime: { value: 0 },
        },
        vertexShader: `
          varying vec3 vWorld;
          varying float vDist;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            vDist = length(w.xz - cameraPosition.xz);
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: `
          uniform vec3 uBase, uHor;
          uniform float uLights, uTime;
          varying vec3 vWorld;
          varying float vDist;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1, 0)), f.x),
              mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x),
              f.y
            );
          }
          void main() {
            vec2 p = vWorld.xz;
            float cluster = smoothstep(0.45, 0.85, noise(p * 0.012) * 0.7 + noise(p * 0.04) * 0.3);
            vec2 cell = floor(p / 3.0);
            vec2 f = fract(p / 3.0) - 0.5;
            float h = hash(cell);
            vec2 offset = vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5;
            float d = length(f - offset * 0.6);
            float on = step(1.0 - cluster * 0.85 - 0.02, h);
            float twinkle = 0.7 + 0.3 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
            float dotGlow = smoothstep(0.16, 0.0, d) * on * twinkle;
            vec3 lightCol = mix(vec3(1.0, 0.62, 0.2), vec3(1.0, 0.45, 0.6), hash(cell + 1.3));
            vec3 col = uBase + lightCol * dotGlow * 2.4 * uLights + lightCol * cluster * 0.05 * uLights;
            float fog = smoothstep(80.0, 520.0, vDist);
            col = mix(col, uHor, fog);
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }) => {
    mat.uniforms.uBase.value.copy(skyState.bottom).multiplyScalar(0.7);
    mat.uniforms.uLights.value = 0.25 + 0.75 * skyState.night;
    mat.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh material={mat} rotation-x={-Math.PI / 2} position={[0, -48, -140]}>
      <planeGeometry args={[2400, 2400]} />
    </mesh>
  );
}

function TrackRibbon() {
  const geo = useMemo(() => {
    const segs = 900;
    const skirt = 0.7;
    const positions: number[] = [];
    const uvs: number[] = [];
    const aU: number[] = [];
    const aSide: number[] = [];
    const indices: number[] = [];
    const frame = createTrackFrame();
    const pL = new THREE.Vector3();
    const pR = new THREE.Vector3();

    const strips: [number, number, number, number, number][] = [
      [-1.7, 0, 1.7, 0, 0],
      [1.7, 0, 1.7, -skirt, 1],
      [-1.7, -skirt, -1.7, 0, 1],
    ];

    for (const [lx, ly, rx, ry, side] of strips) {
      const base = positions.length / 3;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        sampleTrackFrame(u, frame);
        pL.copy(frame.pos).addScaledVector(frame.right, lx).addScaledVector(frame.up, ly);
        pR.copy(frame.pos).addScaledVector(frame.right, rx).addScaledVector(frame.up, ry);
        positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
        uvs.push(0, u * TRACK_LENGTH, 1, u * TRACK_LENGTH);
        aU.push(u, u);
        aSide.push(side, side);
        if (i < segs) {
          const v = base + i * 2;
          indices.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
        }
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute("aU", new THREE.Float32BufferAttribute(aU, 1));
    g.setAttribute("aSide", new THREE.Float32BufferAttribute(aSide, 1));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: trackShaderUniforms,
        vertexShader: `
          attribute float aU;
          attribute float aSide;
          varying vec2 vUv;
          varying float vU;
          varying float vSide;
          varying float vDepth;
          void main() {
            vUv = uv;
            vU = aU;
            vSide = aSide;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uLit, uTime, uFogNear, uFogFar;
          uniform vec3 uFogColor;
          varying vec2 vUv;
          varying float vU;
          varying float vSide;
          varying float vDepth;
          void main() {
            float x = vUv.x;
            float behind = smoothstep(uLit + 0.0015, uLit - 0.002, vU);
            float near = exp(-abs(vU - uLit) * 90.0);
            float lit = clamp(behind * 0.75 + near * 0.6, 0.0, 1.0);
            vec3 crimson = vec3(0.32, 0.012, 0.045);
            vec3 hot = vec3(1.6, 0.18, 0.36);
            vec3 sun = vec3(2.6, 1.3, 0.05);

            vec3 top = mix(vec3(0.045, 0.012, 0.03), crimson, 0.25 + lit * 0.75);
            float fw = fwidth(x) * 1.5;
            float lanes = 0.0;
            for (int i = 1; i < 4; i++) {
              float c = float(i) * 0.25;
              lanes += 1.0 - smoothstep(0.006 - fw, 0.006 + fw, abs(x - c));
            }
            float edge = (1.0 - smoothstep(0.025 - fw, 0.025 + fw, min(x, 1.0 - x))) * 0.85;
            float pulse = sin(vUv.y * 0.35 - uTime * 3.0) * 0.5 + 0.5;
            pulse *= smoothstep(0.02, 0.0, abs(vU - uLit)) * 1.4;

            vec3 col = top;
            col += lanes * mix(vec3(0.18, 0.1, 0.12), sun * 0.8, lit);
            col += edge * mix(vec3(0.35, 0.03, 0.09), hot, lit);
            col += pulse * hot * 0.35;

            vec3 skirt = vec3(0.02, 0.005, 0.012);
            float lip = 1.0 - smoothstep(0.0, 0.08, min(x, 1.0 - x));
            skirt += lip * mix(vec3(0.15, 0.02, 0.05), hot * 0.8, lit);
            col = mix(col, skirt, vSide);

            float f = smoothstep(uFogNear, uFogFar, vDepth);
            col = mix(col, uFogColor, f);
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  return <mesh geometry={geo} material={mat} />;
}

function TrackPylons() {
  const count = Math.floor(TRACK_LENGTH / 8);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  const items = useMemo(() => {
    const arr: { u: number; mPole: THREE.Matrix4; mBulb: THREE.Matrix4 }[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 1; i < count; i++) {
      const u = i / count;
      for (const side of [-1, 1]) {
        const pos = trackPoint(u, 2.15 * side, 0);
        dummy.position.copy(pos);
        dummy.rotation.set(0, trackYaw(u), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        const mPole = dummy.matrix.clone();
        dummy.position.y += 1.55;
        dummy.updateMatrix();
        arr.push({ u, mPole, mBulb: dummy.matrix.clone() });
      }
    }
    return arr;
  }, [count]);

  const poleGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.045, 0.07, 1.5, 6);
    g.translate(0, 0.75, 0);
    return g;
  }, []);

  const bulbMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const litCache = useMemo(() => new Uint8Array(items.length).fill(2), [items.length]);
  const litColor = useMemo(() => new THREE.Color(PALETTE.sun).multiplyScalar(3.2), []);
  const dimColor = useMemo(() => new THREE.Color("#3a1622"), []);

  useEffect(() => {
    return () => {
      poleGeo.dispose();
      bulbMat.dispose();
    };
  }, [poleGeo, bulbMat]);

  useFrame(() => {
    const poles = poleRef.current;
    const bulbs = bulbRef.current;
    if (!poles || !bulbs) return;

    if (litCache[0] === 2) {
      items.forEach((item, idx) => {
        poles.setMatrixAt(idx, item.mPole);
        bulbs.setMatrixAt(idx, item.mBulb);
      });
      poles.instanceMatrix.needsUpdate = true;
      bulbs.instanceMatrix.needsUpdate = true;
    }

    let dirty = false;
    const uLit = trackShaderUniforms.uLit.value;
    items.forEach((item, idx) => {
      const on = item.u < uLit + 0.012 ? 1 : 0;
      if (litCache[idx] !== on) {
        litCache[idx] = on;
        bulbs.setColorAt(idx, on ? litColor : dimColor);
        dirty = true;
      }
    });
    if (dirty && bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh
        ref={poleRef}
        args={[poleGeo, getToonMaterial("#2a1118", { rim: false }), items.length]}
      />
      <instancedMesh ref={bulbRef} args={[undefined, bulbMat, items.length]}>
        <sphereGeometry args={[0.13, 10, 8]} />
      </instancedMesh>
    </>
  );
}

function IslandBase({
  u,
  radius,
  depth = 0.9,
  color = "#3b1020",
}: {
  u: number;
  radius: number;
  depth?: number;
  color?: string;
}) {
  const mats = useMemo(
    () => ({
      top: getToonMaterial(color, { rim: false }),
      rock: getToonMaterial("#3a1428", { rim: false }),
    }),
    [color]
  );

  const rockGeo = useMemo(() => {
    const cone = new THREE.ConeGeometry(radius, 1.5 * radius, 9, 3);
    const pos = cone.attributes.position;
    const rand = seededRandom(Math.round(radius * 100 + u * 1000));
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) < 0.7 * radius) {
        pos.setX(i, pos.getX(i) * (0.85 + 0.3 * rand()));
        pos.setZ(i, pos.getZ(i) * (0.85 + 0.3 * rand()));
      }
    }
    const nonIndexed = cone.toNonIndexed();
    cone.dispose();
    nonIndexed.computeVertexNormals();
    return nonIndexed;
  }, [radius, u]);

  useEffect(() => () => rockGeo.dispose(), [rockGeo]);

  const position = useMemo(() => trackPoint(u, 0, -depth - 0.35), [u, depth]);
  const yaw = useMemo(() => trackYaw(u), [u]);

  return (
    <group position={position} rotation-y={yaw}>
      <mesh material={mats.top}>
        <cylinderGeometry args={[radius, radius * 0.98, 0.7, 9]} />
      </mesh>
      <mesh
        geometry={rockGeo}
        material={mats.rock}
        position-y={-0.35 - 0.75 * radius}
        rotation-x={Math.PI}
      />
    </group>
  );
}

function FloatingRocks() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const rocks = useMemo(() => {
    const rand = seededRandom(42);
    const colors = ["#5a1a33", "#3d1a3d", "#2a3672", "#6a2040"];
    const frame = createTrackFrame();
    return Array.from({ length: 170 }, () => {
      sampleTrackFrame(rand(), frame);
      const side = (rand() < 0.5 ? -1 : 1) * (7 + 55 * Math.pow(rand(), 0.7));
      const p = frame.pos
        .clone()
        .addScaledVector(frame.right, side)
        .add(new THREE.Vector3(0, -4 - 26 * rand(), (rand() - 0.5) * 10));
      return {
        p,
        s: 0.35 + 3.6 * Math.pow(rand(), 2.2),
        rot: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
        spin: (rand() - 0.5) * 0.3,
        phase: rand() * 6,
        c: new THREE.Color(colors[Math.floor(rand() * colors.length)]),
      };
    });
  }, []);

  const mat = getToonMaterial("#ffffff", { rim: false });
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colored = useRef(false);

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = storyState.reduced ? 0 : clock.elapsedTime;
    rocks.forEach((r, idx) => {
      dummy.position.copy(r.p);
      dummy.position.y += 0.5 * Math.sin(0.5 * t + r.phase);
      dummy.rotation.set(
        r.rot.x + t * r.spin,
        r.rot.y + t * r.spin * 0.7,
        r.rot.z
      );
      dummy.scale.setScalar(r.s);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      if (!colored.current) inst.setColorAt(idx, r.c);
    });
    colored.current = true;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, mat, rocks.length]}
      frustumCulled={false}
    >
      <dodecahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}

export default function RelayWorld() {
  const scene = useThree((s) => s.scene);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const fog = useMemo(() => new THREE.Fog("#000000", 70, 300), []);

  useFrame(({ clock }) => {
    updateAtmosphere(storyState.p);
    scene.fog = fog;
    fog.color.copy(skyState.horizon);
    trackShaderUniforms.uTime.value = clock.elapsedTime;

    if (hemiRef.current) {
      hemiRef.current.color
        .copy(skyState.top)
        .lerp(skyState.horizon, 0.5)
        .offsetHSL(0, 0, 0.25);
      hemiRef.current.groundColor.copy(skyState.bottom).offsetHSL(0, 0, 0.05);
      hemiRef.current.intensity = 1.5 + 0.8 * skyState.dawn;
    }

    if (dirRef.current) {
      dirRef.current.color.set("#cfd8ff").lerp(skyState.sun, skyState.dawn);
      dirRef.current.intensity = 1.6 + 1.4 * skyState.dawn;
      dirRef.current.position
        .copy(storyState.focus)
        .add(
          skyState.dawn > 0.3
            ? lightOffset.set(10, 14, -18)
            : lightOffset.set(-12, 18, 8)
        );
      dirRef.current.target.position.copy(storyState.focus);
      dirRef.current.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} intensity={1.6} />
      <directionalLight ref={dirRef} intensity={1.6} />
      <SkyDome />
      <Starfield />
      <CityFloor />
      <TrackRibbon />
      <TrackPylons />
      <FloatingRocks />
      <IslandBase u={0.012} radius={6.5} />
      <IslandBase u={0.55} radius={18} color="#2c0c1a" depth={0.6} />
      <IslandBase u={0.76} radius={11} color="#251036" />
      <IslandBase u={0.967} radius={11} color="#4a1428" />
    </>
  );
}
