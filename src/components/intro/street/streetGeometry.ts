import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const geometryCache = new Map<string, THREE.BufferGeometry>();
const mergedBuildingCache = new Map<string, StreetBuildingMergedGeos>();

export interface StreetBuildingGeoSpec {
  width: number;
  depth: number;
  floors: number;
  styleVariant: "traditional" | "market" | "heritage" | "commercial";
  hasBalcony: boolean;
  hasWaterTank: boolean;
  hasSlopedRoof: boolean;
  hasVerticalPipe: boolean;
  hasExternalStairs: boolean;
  hasPorchColonnade: boolean;
  hasShop: boolean;
}

export interface StreetBuildingMergedGeos {
  body: THREE.BufferGeometry;
  plinth: THREE.BufferGeometry;
  trim: THREE.BufferGeometry | null;
  accent: THREE.BufferGeometry | null;
  dark: THREE.BufferGeometry | null;
  glass: THREE.BufferGeometry | null;
  shutter: THREE.BufferGeometry | null;
}

function pushPart(
  bucket: THREE.BufferGeometry[],
  baseGeo: THREE.BufferGeometry,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  disposeBase = true
): void {
  const g = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo.clone();
  if (disposeBase) baseGeo.dispose();
  g.deleteAttribute("tangent");
  if (!g.getAttribute("normal")) g.computeVertexNormals();
  if (!g.getAttribute("uv")) {
    const count = g.getAttribute("position").count;
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0));
  m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  bucket.push(g);
}

function finalizeBucket(bucket: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (bucket.length === 0) return null;
  const merged = mergeGeometries(bucket, false);
  for (const g of bucket) g.dispose();
  if (!merged) return null;
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Merges static per-material architectural trim, cornices, windows, shutters,
 * balconies, and stairs for a StreetBuilding configuration so each building uses
 * ~6-9 draw calls instead of 80-100 while preserving identical geometry & look.
 */
export function getStreetBuildingMergedGeos(
  spec: StreetBuildingGeoSpec
): StreetBuildingMergedGeos {
  const key = [
    spec.width.toFixed(2),
    spec.depth.toFixed(2),
    spec.floors,
    spec.styleVariant,
    spec.hasBalcony ? 1 : 0,
    spec.hasWaterTank ? 1 : 0,
    spec.hasSlopedRoof ? 1 : 0,
    spec.hasVerticalPipe ? 1 : 0,
    spec.hasExternalStairs ? 1 : 0,
    spec.hasPorchColonnade ? 1 : 0,
    spec.hasShop ? 1 : 0,
  ].join(":");
  const cached = mergedBuildingCache.get(key);
  if (cached) return cached;

  const {
    width,
    depth,
    floors,
    styleVariant,
    hasBalcony,
    hasWaterTank,
    hasSlopedRoof,
    hasVerticalPipe,
    hasExternalStairs,
    hasPorchColonnade,
    hasShop,
  } = spec;

  const floorH = 3.25;
  const bodyH = floors * floorH + 0.5;
  const isHeritage = styleVariant === "heritage";
  const isCommercial = styleVariant === "commercial";
  const windowCols = width >= 6 ? [-1.8, 0, 1.8] : [-1.25, 1.25];

  const body = getBevelledBoxGeo(width, bodyH, depth, 0.09);

  const plinthParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const accentParts: THREE.BufferGeometry[] = [];
  const darkParts: THREE.BufferGeometry[] = [];
  const glassParts: THREE.BufferGeometry[] = [];
  const shutterParts: THREE.BufferGeometry[] = [];

  // Grounded masonry foundation plinth (+ residential steps if no shop)
  pushPart(
    plinthParts,
    getBevelledBoxGeo(width + 0.45, 1.4, depth + 0.45, 0.05),
    0,
    -0.65,
    0,
    0,
    0,
    false
  );
  if (!hasShop) {
    pushPart(
      plinthParts,
      getBevelledBoxGeo(2.1, 0.2, 0.78, 0.03),
      0,
      0.1,
      depth / 2 + 0.42,
      0,
      0,
      false
    );
  }

  // Pilasters
  for (const side of [-1, 1]) {
    pushPart(
      trimParts,
      getBevelledBoxGeo(isHeritage ? 0.42 : 0.3, bodyH, 0.18, 0.03),
      side * (width / 2 - 0.16),
      bodyH / 2,
      depth / 2 + 0.06,
      0,
      0,
      false
    );
  }

  // Storey cornices
  for (let f = 0; f < floors; f++) {
    const y = (f + 1) * floorH + 0.25;
    pushPart(
      trimParts,
      getBevelledBoxGeo(width + 0.4, 0.22, 0.28, 0.03),
      0,
      y,
      depth / 2 + 0.1,
      0,
      0,
      false
    );
  }

  // Terrace parapet crown (accent) + crest
  pushPart(
    accentParts,
    getBevelledBoxGeo(width + 0.34, 0.42, depth + 0.34, 0.04),
    0,
    bodyH + 0.32,
    0,
    0,
    0,
    false
  );
  if (hasSlopedRoof) {
    pushPart(
      accentParts,
      new THREE.BoxGeometry(width * 0.45, 0.16, 0.22),
      0,
      bodyH + 0.54 + 1.36,
      0
    );
  } else if (isHeritage) {
    for (const px of [-width * 0.38, 0, width * 0.38]) {
      pushPart(
        trimParts,
        new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
        px,
        bodyH + 0.72,
        depth / 2 - 0.12
      );
    }
  } else {
    pushPart(
      trimParts,
      new THREE.BoxGeometry(width * (isCommercial ? 0.72 : 0.5), 0.36, 0.34),
      0,
      bodyH + 0.68,
      depth / 2 - 0.14
    );
  }

  // Vertical rainwater pipe & clamps
  if (hasVerticalPipe) {
    const px = -width / 2 + 0.26;
    const pz = depth / 2 + 0.09;
    pushPart(
      darkParts,
      new THREE.CylinderGeometry(0.055, 0.055, bodyH, 6),
      px,
      bodyH / 2,
      pz
    );
    for (const cy of [-bodyH * 0.3, 0, bodyH * 0.3]) {
      pushPart(
        trimParts,
        new THREE.BoxGeometry(0.16, 0.08, 0.12),
        px,
        bodyH / 2 + cy,
        pz - 0.03
      );
    }
  }

  // Rooftop water tank stand & lid
  if (hasWaterTank) {
    const tx = width * 0.22;
    const ty = bodyH + 0.54;
    const tz = -depth * 0.15;
    pushPart(trimParts, new THREE.BoxGeometry(0.92, 0.44, 0.92), tx, ty + 0.22, tz);
    pushPart(
      accentParts,
      new THREE.CylinderGeometry(0.24, 0.46, 0.14, 12),
      tx,
      ty + 1.42,
      tz
    );
  }

  // External staircase steps + handrail
  if (hasExternalStairs && floors >= 2) {
    const sx = width / 2 + 0.32;
    for (let s = 0; s < 7; s++) {
      pushPart(
        trimParts,
        new THREE.BoxGeometry(0.64, 0.22, 0.48),
        sx,
        0.25 + s * 0.45,
        0.2 + 1.4 - s * 0.42
      );
    }
    pushPart(
      darkParts,
      new THREE.BoxGeometry(0.06, 0.08, 3.8),
      sx + 0.3,
      1.9,
      0.3,
      -0.78,
      0
    );
  }

  // Upper storeys: arched windows & balcony
  for (let idx = 0; idx < floors - 1; idx++) {
    const floorIndex = idx + 1;
    const wy = floorIndex * floorH + 1.75;
    const wz = depth / 2;

    for (const wx of windowCols) {
      pushPart(glassParts, new THREE.BoxGeometry(0.88, 1.22, 0.09), wx, wy, wz + 0.03);
      pushPart(
        glassParts,
        new THREE.CylinderGeometry(0.44, 0.44, 0.09, 10, 1, false, 0, Math.PI),
        wx,
        wy + 0.61,
        wz + 0.03,
        Math.PI / 2,
        0
      );
      pushPart(
        trimParts,
        new THREE.CylinderGeometry(0.53, 0.53, 0.08, 10, 1, false, 0, Math.PI),
        wx,
        wy + 0.61,
        wz + 0.07,
        Math.PI / 2,
        0
      );
      pushPart(trimParts, new THREE.BoxGeometry(1.2, 0.12, 0.26), wx, wy - 0.66, wz + 0.13);
      if (!isCommercial) {
        pushPart(
          trimParts,
          new THREE.BoxGeometry(1.38, 0.08, 0.46),
          wx,
          wy + 1.12,
          wz + 0.24,
          0.28,
          0
        );
      }
      for (const side of [-1, 1]) {
        pushPart(
          shutterParts,
          new THREE.BoxGeometry(0.32, 1.15, 0.06),
          wx + side * 0.58,
          wy,
          wz + 0.13,
          0,
          side * -0.42
        );
      }
    }

    if (hasBalcony && floorIndex === 1) {
      const by = floorIndex * floorH + 0.45;
      const bz = depth / 2 + 0.5;
      pushPart(
        trimParts,
        getBevelledBoxGeo(width * 0.78, 0.16, 0.98, 0.03),
        0,
        by,
        bz,
        0,
        0,
        false
      );
      for (const bx of [-width * 0.3, 0, width * 0.3]) {
        pushPart(accentParts, new THREE.BoxGeometry(0.18, 0.32, 0.48), bx, by - 0.22, bz - 0.25);
      }
      pushPart(
        accentParts,
        new THREE.BoxGeometry(width * 0.78, 0.1, 0.08),
        0,
        by + 0.48,
        bz + 0.44
      );
      if (!isHeritage) {
        for (let b = 0; b < 7; b++) {
          const bx = (b / 6 - 0.5) * (width * 0.7);
          pushPart(
            darkParts,
            new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6),
            bx,
            by + 0.24,
            bz + 0.44
          );
        }
      }
    }
  }

  // Residential entrance trim (!hasShop)
  if (!hasShop) {
    const gz = depth / 2;
    pushPart(
      trimParts,
      getCuspedArchGeo(1.75, 1.3, 0.16),
      0,
      1.48,
      gz + 0.14,
      0,
      0,
      false
    );
    pushPart(trimParts, new THREE.BoxGeometry(1.8, 0.1, 0.52), 0, 2.65, gz + 0.24, 0.25, 0);
    if (hasPorchColonnade) {
      for (const px of [-0.95, 0.95]) {
        pushPart(
          trimParts,
          new THREE.CylinderGeometry(0.09, 0.11, 2.55, 8),
          px,
          1.32,
          gz + 0.52
        );
      }
    }
  }

  const result: StreetBuildingMergedGeos = {
    body,
    plinth: finalizeBucket(plinthParts)!,
    trim: finalizeBucket(trimParts),
    accent: finalizeBucket(accentParts),
    dark: finalizeBucket(darkParts),
    glass: finalizeBucket(glassParts),
    shutter: finalizeBucket(shutterParts),
  };
  mergedBuildingCache.set(key, result);
  return result;
}

/**
 * Cached bevelled box geometry centered at (0,0,0) with crisp chamfered edges
 * so stylized buildings catch sunlight and outlines without looking like sharp primitives.
 */
export function getBevelledBoxGeo(
  width: number,
  height: number,
  depth: number,
  bevel = 0.075
): THREE.BufferGeometry {
  const b = Math.min(bevel, width * 0.2, height * 0.2, depth * 0.2);
  const key = `bbox:${width.toFixed(2)}:${height.toFixed(2)}:${depth.toFixed(2)}:${b.toFixed(3)}`;
  const cached = geometryCache.get(key);
  if (cached) return cached;

  const iw = Math.max(width - 2 * b, 0.05);
  const ih = Math.max(height - 2 * b, 0.05);
  const id = Math.max(depth - 2 * b, 0.05);

  const shape = new THREE.Shape();
  shape.moveTo(-iw / 2, -ih / 2);
  shape.lineTo(iw / 2, -ih / 2);
  shape.lineTo(iw / 2, ih / 2);
  shape.lineTo(-iw / 2, ih / 2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: id,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geo.center();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  geometryCache.set(key, geo);
  return geo;
}

/**
 * Cached scalloped Indian cusped archway lintel geometry for verandas & gateways.
 */
export function getCuspedArchGeo(
  span: number,
  height: number,
  depth: number
): THREE.BufferGeometry {
  const key = `arch:${span.toFixed(2)}:${height.toFixed(2)}:${depth.toFixed(2)}`;
  const cached = geometryCache.get(key);
  if (cached) return cached;

  const hw = span / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, height);
  shape.lineTo(hw, height);
  shape.lineTo(hw, 0);

  // Inner cusped scalloped arch opening
  const steps = 12;
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const ang = t * Math.PI;
    const scallop = 0.06 * Math.abs(Math.sin(t * Math.PI * 5));
    const rx = Math.cos(ang) * (hw * 0.78 - scallop);
    const ry = Math.sin(ang) * (height * 0.78 - scallop);
    shape.lineTo(rx, ry);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  geometryCache.set(key, geo);
  return geo;
}

export function getCachedStreetGeometry(
  key: string,
  factory: () => THREE.BufferGeometry
): THREE.BufferGeometry {
  const cached = geometryCache.get(key);
  if (cached) return cached;
  const geo = factory();
  geometryCache.set(key, geo);
  return geo;
}

export function disposeStreetGeometries(): void {
  geometryCache.forEach((g) => g.dispose());
  geometryCache.clear();
  mergedBuildingCache.forEach((m) => {
    m.plinth.dispose();
    m.trim?.dispose();
    m.accent?.dispose();
    m.dark?.dispose();
    m.glass?.dispose();
    m.shutter?.dispose();
  });
  mergedBuildingCache.clear();
}
