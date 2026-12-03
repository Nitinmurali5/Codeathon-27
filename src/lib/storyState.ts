import * as THREE from "three";

export const PALETTE = {
  ink: "#15060B",
  black: "#1C1E1F",
  cream: "#F6F0E8",
  paper: "#FFFBF5",
  crimson: "#991B3D",
  crimsonHot: "#C2264F",
  wine: "#620821",
  navy: "#0B1B4D",
  navySoft: "#24398A",
  teal: "#5AA7A7",
  sun: "#F5B000",
  blush: "#F2B8C6",
} as const;

export interface StoryChapter {
  id: string;
  name: string;
  from: number;
  to: number;
}

export const CHAPTERS: StoryChapter[] = [
  { id: "start", name: "Start", from: 0, to: 0.1 },
  { id: "idea", name: "Ideate", from: 0.1, to: 0.29 },
  { id: "tracks", name: "Tracks", from: 0.29, to: 0.47 },
  { id: "pass", name: "Handoff", from: 0.47, to: 0.64 },
  { id: "sprint", name: "Sprint", from: 0.64, to: 0.84 },
  { id: "finish", name: "Finish", from: 0.84, to: 1.0001 },
];

export const LANDMARKS = {
  start: 0.004,
  fork: 0.37,
  pass: 0.585,
  arena: 0.76,
  finish: 0.955,
} as const;

/** Piecewise scroll -> normalized runner progress so start & finish hold cleanly */
export const PROGRESS_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.075, 0],
  [0.29, 0.25],
  [0.47, 0.455],
  [0.555, 0.565],
  [0.6, 0.6],
  [0.84, 0.855],
  [0.93, 0.963],
  [1, 0.966],
];

/** Mutable shared state updated by scroll & read in R3F useFrame at 60fps */
export const storyState = {
  target: 0,
  p: 0,
  pointer: new THREE.Vector2(0, 0),
  jumpAt: -10,
  baton: new THREE.Vector3(),
  focus: new THREE.Vector3(),
  steps: 0,
  reduced: false,
  snap: false,
};

export function clamp(val: number, min = 0, max = 1): number {
  return Math.min(Math.max(val, min), max);
}

export function rangeProgress(val: number, start: number, end: number): number {
  return clamp((val - start) / (end - start));
}

function smoothstep01(t: number): number {
  return t * t * (3 - 2 * t);
}

export function sampleCurve(
  stops: ReadonlyArray<readonly [number, number]>,
  t: number
): number {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, v0] = stops[i - 1];
      const [t1, v1] = stops[i];
      return v0 + (v1 - v0) * smoothstep01((t - t0) / (t1 - t0));
    }
  }
  return stops[stops.length - 1][1];
}
