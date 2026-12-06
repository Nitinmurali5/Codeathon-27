import * as THREE from "three";
import { createTrackFrame, sampleTrackFrame } from "../RelayTrack";

const scratchFrame = createTrackFrame();

/**
 * Computes Y-axis rotation so an object whose local front is +Z (0, 0, 1)
 * faces directly inward toward the road centreline from the given side.
 *
 * side = -1 (left of road, at -right) -> faces +right
 * side = +1 (right of road, at +right) -> faces -right
 */
export function inwardRoadYaw(u: number, side: -1 | 1): number {
  const f = sampleTrackFrame(u, scratchFrame);
  const ix = -side * f.right.x;
  const iz = -side * f.right.z;
  return Math.atan2(ix, iz);
}

/**
 * Computes world position and inward-facing Y rotation on either side of the road.
 */
export function streetSidePlacement(
  u: number,
  side: -1 | 1,
  lateralDist: number,
  height = 0.16
): { pos: [number, number, number]; rotY: number } {
  const f = sampleTrackFrame(u, scratchFrame);
  const px = f.pos.x + f.right.x * (side * lateralDist);
  const py = f.pos.y + height;
  const pz = f.pos.z + f.right.z * (side * lateralDist);
  const ix = -side * f.right.x;
  const iz = -side * f.right.z;
  return {
    pos: [px, py, pz],
    rotY: Math.atan2(ix, iz),
  };
}

/**
 * Returns true when ?debugArrows=1 is present in the URL so forward-direction
 * verification arrows can be toggled temporarily without cluttering normal views.
 */
export function isDebugArrowsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("debugArrows") === "1";
}

/**
 * Development-only flag (?debugCulling=1) that disables frustum culling on
 * procedural/instanced objects so normal vs unculled rendering can be compared.
 */
export function isDebugCullingEnabled(): boolean {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("debugCulling") === "1";
}

/**
 * Development-only flag (?perf=1, ?debugPerf=1, or ?debugCulling=1) to display
 * live FPS, draw calls, and rendered triangle counts.
 */
export function isDebugPerfEnabled(): boolean {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get("perf") === "1" ||
    params.get("debugPerf") === "1" ||
    params.get("debugCulling") === "1"
  );
}
