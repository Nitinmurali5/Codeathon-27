import * as THREE from "three";

const geometryCache = new Map<string, THREE.BufferGeometry>();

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

export function disposeStreetGeometries(): void {
  geometryCache.forEach((g) => g.dispose());
  geometryCache.clear();
}
