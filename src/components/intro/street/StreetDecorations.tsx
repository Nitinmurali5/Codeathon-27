"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { storyState } from "@/lib/storyState";
import { getGlowMaterial, getToonMaterial, seededRandom } from "../RelayTrack";
import {
  getCachedStandardMaterial,
  getRangoliTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";

const FLAG_COLORS = [
  STREET_PALETTE.vermilion,
  STREET_PALETTE.mustard,
  STREET_PALETTE.raniPink,
  STREET_PALETTE.teal,
  STREET_PALETTE.cream,
];

/** Overhead catenary festival bunting flags with wind sway */
export function BuntingString({
  start,
  end,
  sag = 0.75,
  count = 14,
  phase = 0,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
  phase?: number;
}) {
  const flagRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { cordGeo, flags } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const cg = new THREE.TubeGeometry(curve, 18, 0.02, 5, false);

    const tangent = b.clone().sub(a).normalize();
    const yaw = Math.atan2(tangent.x, tangent.z);

    const list = Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const p = curve.getPoint(t);
      return {
        pos: [p.x, p.y - 0.14, p.z] as [number, number, number],
        yaw,
        color: FLAG_COLORS[i % FLAG_COLORS.length],
        offset: i * 0.45 + phase,
      };
    });

    return { cordGeo: cg, flags: list };
  }, [start, end, sag, count, phase]);

  useEffect(() => () => cordGeo.dispose(), [cordGeo]);

  useFrame(({ clock }) => {
    if (storyState.reduced) return;
    const t = clock.elapsedTime;
    flagRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.rotation.z = 0.18 * Math.sin(t * 2.5 + flags[i].offset);
    });
  });

  const cordMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });

  return (
    <group>
      <mesh geometry={cordGeo} material={cordMat} />
      {flags.map((f, i) => (
        <mesh
          key={i}
          ref={(el) => {
            flagRefs.current[i] = el;
          }}
          position={f.pos}
          rotation={[Math.PI, f.yaw + Math.PI / 2, 0]}
          material={getToonMaterial(f.color, { rim: false, side: THREE.DoubleSide })}
        >
          <coneGeometry args={[0.16, 0.34, 3]} />
        </mesh>
      ))}
    </group>
  );
}

/** Draped marigold flower garland with gentle swinging motion */
export function MarigoldGarland({
  start,
  end,
  sag = 0.65,
  count = 15,
  phase = 0,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
  phase?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bulbs = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);

    return Array.from({ length: count }, (_, i) => {
      const t = i / Math.max(count - 1, 1);
      const p = curve.getPoint(t);
      return {
        pos: [p.x, p.y, p.z] as [number, number, number],
        color:
          i % 4 === 0
            ? STREET_PALETTE.leafGreen
            : i % 2 === 0
            ? STREET_PALETTE.marigold
            : STREET_PALETTE.mustard,
        scale: i % 4 === 0 ? 0.72 : 1,
      };
    });
  }, [start, end, sag, count]);

  useFrame(({ clock }) => {
    if (!groupRef.current || storyState.reduced) return;
    groupRef.current.rotation.z = 0.024 * Math.sin(clock.elapsedTime * 1.8 + phase);
  });

  return (
    <group ref={groupRef}>
      {bulbs.map((b, i) => (
        <mesh
          key={i}
          position={b.pos}
          scale={b.scale}
          material={getToonMaterial(b.color, { rim: false })}
        >
          <dodecahedronGeometry args={[0.13, 0]} />
        </mesh>
      ))}
    </group>
  );
}

/** Warm festival fairy light string with subtle warm flicker */
export function FairyLightString({
  start,
  end,
  sag = 0.7,
  count = 12,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
}) {
  const bulbRefs = useRef<(THREE.Mesh | null)[]>([]);
  const bulbs = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    return Array.from({ length: count }, (_, i) => {
      const p = curve.getPoint((i + 0.5) / count);
      return { pos: [p.x, p.y, p.z] as [number, number, number], phase: i * 0.7 };
    });
  }, [start, end, sag, count]);

  const warmGlow = getGlowMaterial(STREET_PALETTE.mustard, 1.35);
  const pinkGlow = getGlowMaterial(STREET_PALETTE.raniPink, 1.25);

  useFrame(({ clock }) => {
    if (storyState.reduced) return;
    const t = clock.elapsedTime;
    bulbRefs.current.forEach((m, i) => {
      if (!m) return;
      const s = 0.9 + 0.2 * Math.sin(t * 4.2 + bulbs[i].phase);
      m.scale.setScalar(s);
    });
  });

  return (
    <group>
      {bulbs.map((b, i) => (
        <mesh
          key={i}
          ref={(el) => {
            bulbRefs.current[i] = el;
          }}
          position={b.pos}
          material={i % 3 === 0 ? pinkGlow : warmGlow}
        >
          <sphereGeometry args={[0.08, 7, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/** Hanging doorway Toran (mango-leaf & marigold swag) */
export function ToranBanner({
  position = [0, 0, 0],
  rotationY = 0,
  width = 3.2,
}: {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const drops = 9;

  useFrame(({ clock }) => {
    if (!ref.current || storyState.reduced) return;
    ref.current.rotation.x = 0.045 * Math.sin(clock.elapsedTime * 2.1);
  });

  const leafMat = getToonMaterial(STREET_PALETTE.leafGreen, { rim: false });
  const marigoldMat = getToonMaterial(STREET_PALETTE.marigold, { rim: false });
  const redMat = getToonMaterial(STREET_PALETTE.vermilion, { rim: false });

  return (
    <group ref={ref} position={position} rotation-y={rotationY}>
      <mesh material={redMat}>
        <boxGeometry args={[width, 0.14, 0.08]} />
      </mesh>
      {Array.from({ length: drops }).map((_, i) => {
        const x = ((i / (drops - 1)) - 0.5) * (width - 0.35);
        return (
          <group key={i} position={[x, -0.18, 0]}>
            <mesh material={i % 2 === 0 ? leafMat : marigoldMat}>
              <coneGeometry args={[0.11, 0.28, 4]} />
            </mesh>
            <mesh position-y={-0.18} material={redMat}>
              <sphereGeometry args={[0.06, 6, 6]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Procedural steam rising from chai kettles & street food stalls */
export function SteamPlume({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const puffRefs = useRef<(THREE.Mesh | null)[]>([]);
  const puffs = useMemo(() => [0, 0.25, 0.5, 0.75], []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#FFF9EE",
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }) => {
    if (storyState.reduced) return;
    const t = clock.elapsedTime * 0.55;
    puffRefs.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t + puffs[i]) % 1;
      m.position.set(
        Math.sin(phase * 6.28 + i) * 0.12,
        phase * 1.45,
        Math.cos(phase * 4.5 + i) * 0.08
      );
      const s = 0.35 + Math.sin(phase * Math.PI) * 0.85;
      m.scale.setScalar(s);
    });
  });

  return (
    <group position={position}>
      {puffs.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffRefs.current[i] = el;
          }}
          material={mat}
        >
          <sphereGeometry args={[0.14, 7, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/** Subtle floating golden afternoon dust motes along the street */
export function AfternoonDustMotes() {
  const { geo, mat } = useMemo(() => {
    const rand = seededRandom(303);
    const count = 420;
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos.set([(rand() - 0.5) * 44, 0.8 + rand() * 8, 12 - rand() * 310], i * 3);
      seeds[i] = rand();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        varying float vA;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.4 + aSeed * 20.0) * 0.6;
          p.y += cos(uTime * 0.5 + aSeed * 15.0) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(24.0 / max(-mv.z, 1.0), 1.5, 4.5);
          vA = 0.25 + 0.2 * sin(uTime * 1.2 + aSeed * 30.0);
        }
      `,
      fragmentShader: `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.1, d);
          gl_FragColor = vec4(1.0, 0.94, 0.78, a * vA);
        }
      `,
    });

    return { geo: g, mat: m };
  }, []);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    if (!storyState.reduced) {
      mat.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/** Standalone Rangoli ground decal */
export function RangoliMedallion({
  position = [0, 0.03, 0],
  size = 4,
  variant = 0,
}: {
  position?: [number, number, number];
  size?: number;
  variant?: number;
}) {
  const mat = useMemo(
    () =>
      getCachedStandardMaterial(`rangoliDecal:${variant % 2}`, () => {
        const tex = getRangoliTexture(variant);
        return new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          polygonOffset: true,
          polygonOffsetFactor: -4,
        });
      }),
    [variant]
  );

  return (
    <mesh position={position} rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
