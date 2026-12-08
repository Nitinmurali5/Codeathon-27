"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getToonGradient, getToonMaterial } from "../RelayTrack";
import { getCachedStandardMaterial } from "../textures/proceduralTextures";

export const SRI_ESHWAR_ARCH_URL = "/models/landmarks/sri-eshwar-arch.glb";

function createSignCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext("2d")!];
}

function getBlueCladdingMaterial(): THREE.MeshToonMaterial {
  return getCachedStandardMaterial("landmark:sriEshwarBlueCladMatV2", () => {
    const [canvas, ctx] = createSignCanvas(256, 256);
    ctx.fillStyle = "#48A9CB";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle alternating horizontal panel tonal bands + crisp architectural seam grooves
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = (y / 32) % 2 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)";
      ctx.fillRect(0, y, 256, 32);
      ctx.fillStyle = "#2E81A1";
      ctx.fillRect(0, y, 256, 2.5);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(0, y + 2.5, 256, 1.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    tex.anisotropy = 4;
    tex.needsUpdate = true;

    return new THREE.MeshToonMaterial({
      map: tex,
      gradientMap: getToonGradient(),
      color: "#ffffff",
      side: THREE.DoubleSide,
    });
  }) as THREE.MeshToonMaterial;
}

function getCreamStuccoMaterial(): THREE.MeshToonMaterial {
  return getCachedStandardMaterial("landmark:sriEshwarCreamStuccoMatV2", () => {
    const [canvas, ctx] = createSignCanvas(256, 256);
    ctx.fillStyle = "#F3E1BC";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "rgba(180,145,100,0.06)";
    for (let y = 0; y < 256; y += 16) {
      for (let x = ((y / 16) % 2) * 16; x < 256; x += 32) {
        ctx.fillRect(x, y, 12, 8);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return new THREE.MeshToonMaterial({
      map: tex,
      gradientMap: getToonGradient(),
      color: "#ffffff",
      side: THREE.DoubleSide,
    });
  }) as THREE.MeshToonMaterial;
}

function getSriEshwarTopSignMaterial(): THREE.MeshBasicMaterial {
  return getCachedStandardMaterial("landmark:sriEshwarTopSignMatV2", () => {
    const [canvas, ctx] = createSignCanvas(1024, 256);

    ctx.fillStyle = "#48A9CB";
    ctx.fillRect(0, 0, 1024, 256);

    // Horizontal cladding grooves matching pillars
    for (let y = 26; y < 248; y += 28) {
      ctx.fillStyle = "#2E81A1";
      ctx.fillRect(0, y, 1024, 2.5);
    }

    // Crisp cream bevel border & terracotta cornice cap
    ctx.fillStyle = "#E26628";
    ctx.fillRect(0, 0, 1024, 16);
    ctx.strokeStyle = "#F3E1BC";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 20, 1008, 226);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // "SriEshwar" 3D terracotta-orange lettering matching the real gateway sign
    ctx.font = '900 108px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    ctx.lineJoin = "round";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#5A2815";
    ctx.strokeText("SriEshwar", 512, 102);
    ctx.fillStyle = "#E66D2E";
    ctx.fillText("SriEshwar", 512, 102);

    // "College of Engineering" crisp white lettering with dark edge
    ctx.font = '800 44px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#1E2A32";
    ctx.strokeText("College of Engineering", 512, 186);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("College of Engineering", 512, 186);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return new THREE.MeshBasicMaterial({ map: tex });
  }) as THREE.MeshBasicMaterial;
}

function getSriEshwarPlaqueMaterial(): THREE.MeshBasicMaterial {
  return getCachedStandardMaterial("landmark:sriEshwarPlaqueMatV2", () => {
    const [canvas, ctx] = createSignCanvas(512, 160);
    ctx.fillStyle = "#5B3E34";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = "#E26628";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 66px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#2A1812";
    ctx.strokeText("Sri Eshwar", 256, 68);
    ctx.fillStyle = "#D4B684";
    ctx.fillText("Sri Eshwar", 256, 68);

    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    ctx.fillStyle = "#F3E1BC";
    ctx.fillText("College of Engineering", 256, 118);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return new THREE.MeshBasicMaterial({ map: tex });
  }) as THREE.MeshBasicMaterial;
}

export function SriEshwarGatewayArch({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 9.4,
}: {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  const gltf = useGLTF(SRI_ESHWAR_ARCH_URL);

  const materialsByName = useMemo(() => {
    const blue = getBlueCladdingMaterial();
    const cream = getCreamStuccoMaterial();
    const orange = getToonMaterial("#E26628", { rim: false });
    orange.side = THREE.DoubleSide;
    const brown = getToonMaterial("#5B3E34", { rim: false });
    brown.side = THREE.DoubleSide;
    const stone = getToonMaterial("#C8A286", { rim: false });
    stone.side = THREE.DoubleSide;
    const grass = getToonMaterial("#46822E", { rim: false });
    grass.side = THREE.DoubleSide;
    const foliage = getCachedStandardMaterial("landmark:sriEshwarFoliageMatV2", () => {
      return new THREE.MeshToonMaterial({
        vertexColors: true,
        gradientMap: getToonGradient(),
        color: "#ffffff",
        side: THREE.DoubleSide,
      });
    });

    return {
      ArchBlue: blue,
      ArchCream: cream,
      ArchOrange: orange,
      ArchBrown: brown,
      ArchStone: stone,
      ArchGrass: grass,
      ArchFoliage: foliage,
    } as Record<string, THREE.Material>;
  }, []);

  const topSignMat = useMemo(() => getSriEshwarTopSignMaterial(), []);
  const plaqueMat = useMemo(() => getSriEshwarPlaqueMaterial(), []);
  const creamRingMat = useMemo(() => getToonMaterial("#F3E1BC", { rim: false }), []);
  const orangeAccentMat = useMemo(() => getToonMaterial("#E26628", { rim: false }), []);
  const brownAccentMat = useMemo(() => getToonMaterial("#5B3E34", { rim: false }), []);
  const glassMat = useMemo(() => getToonMaterial("#A2BCCB", { rim: false }), []);

  const model = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const origMat = mesh.material as THREE.Material | undefined;
        const mapped = origMat?.name ? materialsByName[origMat.name] : undefined;
        mesh.material = mapped ?? materialsByName.ArchCream;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return cloned;
  }, [gltf, materialsByName]);

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <primitive object={model} />

      {/* Crisp front & rear "SriEshwar College of Engineering" header boards */}
      <mesh position={[0, 0.640, 0.049]} material={topSignMat}>
        <planeGeometry args={[0.535, 0.088]} />
      </mesh>
      <mesh position={[0, 0.640, -0.049]} rotation-y={Math.PI} material={topSignMat}>
        <planeGeometry args={[0.535, 0.088]} />
      </mesh>

      {/* Crisp center terracotta keystone */}
      <mesh position={[0, 0.516, 0.026]} material={orangeAccentMat}>
        <cylinderGeometry args={[0.022, 0.015, 0.036, 4]} />
      </mesh>

      {/* Crisp white circular porthole rings matching the real pillars */}
      {([-0.348, 0.348] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.488, 0.036]} material={creamRingMat}>
            <torusGeometry args={[0.025, 0.0045, 8, 20]} />
          </mesh>
          <mesh position={[x, 0.488, -0.036]} rotation-y={Math.PI} material={creamRingMat}>
            <torusGeometry args={[0.025, 0.0045, 8, 20]} />
          </mesh>
        </group>
      ))}

      {/* Crisp rectangular terracotta alcove panels inside both pillar cutouts */}
      <mesh position={[-0.419, 0.264, 0.004]} material={orangeAccentMat}>
        <boxGeometry args={[0.102, 0.094, 0.034]} />
      </mesh>
      <mesh position={[0.419, 0.264, 0.004]} material={orangeAccentMat}>
        <boxGeometry args={[0.102, 0.094, 0.034]} />
      </mesh>

      {/* Left guard room sliding window glazing */}
      <mesh position={[-0.419, 0.135, 0.015]} material={glassMat}>
        <boxGeometry args={[0.095, 0.075, 0.012]} />
      </mesh>

      {/* Left monument wall "Sri Eshwar" plaque & right matching monument stone panel */}
      <mesh position={[-0.65, 0.142, 0.232]} material={plaqueMat}>
        <planeGeometry args={[0.15, 0.056]} />
      </mesh>
      <mesh position={[0.65, 0.142, 0.228]} material={brownAccentMat}>
        <planeGeometry args={[0.145, 0.068]} />
      </mesh>
    </group>
  );
}
