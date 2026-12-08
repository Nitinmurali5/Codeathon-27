import { PALETTE, clamp, rangeProgress, sampleCurve } from "@/lib/storyState";
import type { CharacterId } from "./HybridRunner";

export interface RunnerFallbackLook {
  suit: string;
  cape: string;
  hair: "spiky" | "bun" | "cap" | "puff";
  hairColor?: string;
  eye?: string;
}

export interface SquadMemberSpec {
  id: CharacterId;
  name: string;
  joinChapter: number;
  waitU: number;
  waitLane: number;
  waitYawOffset: number;
  joinStartP: number;
  joinEndP: number;
  appearP: number;
  styleIndex: number;
  look: RunnerFallbackLook;
}

/** Five customized Desi Maximalism characters with deterministic waiting locations & join beats */
export const SQUAD_MEMBERS: readonly SquadMemberSpec[] = [
  {
    id: "arjun",
    name: "Arjun",
    joinChapter: 0,
    waitU: 0.003,
    waitLane: 0,
    waitYawOffset: Math.PI * 0.92,
    joinStartP: 0,
    joinEndP: 0.072,
    appearP: 0,
    styleIndex: 0,
    look: { suit: "#24201E", cape: "#F4B942", hair: "spiky", hairColor: "#18151B" },
  },
  {
    id: "meera",
    name: "Meera",
    joinChapter: 1,
    waitU: 0.202,
    waitLane: 3.9,
    waitYawOffset: -Math.PI * 0.65,
    joinStartP: 0.246,
    joinEndP: 0.278,
    appearP: 0.08,
    styleIndex: 1,
    look: { suit: "#28558F", cape: "#E83E8C", hair: "bun", hairColor: "#18151B" },
  },
  {
    id: "karthik",
    name: "Karthik",
    joinChapter: 2,
    waitU: 0.372,
    waitLane: -3.95,
    waitYawOffset: Math.PI * 0.62,
    joinStartP: 0.402,
    joinEndP: 0.436,
    appearP: 0.25,
    styleIndex: 2,
    look: { suit: "#24201E", cape: "#087E83", hair: "spiky", hairColor: "#18151B" },
  },
  {
    id: "rahul",
    name: "Rahul",
    joinChapter: 3,
    waitU: 0.58,
    waitLane: 3.1,
    waitYawOffset: -Math.PI * 0.7,
    joinStartP: 0.62,
    joinEndP: 0.652,
    appearP: 0.43,
    styleIndex: 3,
    look: {
      suit: "#D8C3A5",
      cape: "#D93828",
      hair: "spiky",
      hairColor: "#18151B",
      eye: PALETTE.ink,
    },
  },
  {
    id: "nandini",
    name: "Nandini",
    joinChapter: 4,
    waitU: 0.776,
    waitLane: 3.9,
    waitYawOffset: -Math.PI * 0.68,
    joinStartP: 0.778,
    joinEndP: 0.808,
    appearP: 0.63,
    styleIndex: 4,
    look: { suit: "#C76D45", cape: "#2B5B84", hair: "puff", hairColor: "#18151B" },
  },
];

export interface RunnerChordTarget {
  u: number;
  lane: number;
  groundY: number;
  yawOffset: number;
  visible: boolean;
  joined: number;
  gaitCap: number;
  wave: number;
  greet: number;
  hop: number;
  cheer: number;
  headYaw: number;
  headTilt: number;
  reach: number;
  look: number;
}

export function createRunnerTargets(): RunnerChordTarget[] {
  return SQUAD_MEMBERS.map(() => ({
    u: 0,
    lane: 0,
    groundY: 0,
    yawOffset: 0,
    visible: true,
    joined: 0,
    gaitCap: 0,
    wave: 0,
    greet: 0,
    hop: 0,
    cheer: 0,
    headYaw: 0,
    headTilt: 0,
    reach: 0,
    look: 1,
  }));
}

function smooth01(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/** Smooth 0 -> 1 -> 0 envelope inside [start, end] */
function bell(p: number, start: number, end: number, pad = 0.28): number {
  if (p <= start || p >= end) return 0;
  const u = (p - start) / (end - start);
  const inA = smooth01(u / pad);
  const outA = smooth01((1 - u) / pad);
  return Math.min(inA, outA);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Formation targets: [laneMeters, duOffset] cleanly separated to prevent chibi head overlap */
const FORM_1: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
];

const FORM_2: ReadonlyArray<readonly [number, number]> = [
  [-0.78, 0],
  [0.78, 0.0012],
  [0, 0],
  [0, 0],
  [0, 0],
];

const FORM_3: ReadonlyArray<readonly [number, number]> = [
  [-1.1, 0.0012],
  [1.1, 0.0004],
  [0, -0.0042],
  [0, 0],
  [0, 0],
];

const FORM_4: ReadonlyArray<readonly [number, number]> = [
  [-0.75, 0.0022],
  [0.75, 0.0014],
  [-1.75, -0.0038],
  [1.75, -0.0034],
  [0, 0],
];

const FORM_5: ReadonlyArray<readonly [number, number]> = [
  [-1.05, 0.0005],
  [1.05, 0.0002],
  [-2.05, -0.0045],
  [2.05, -0.0042],
  [0, 0.0056],
];

/** Staggered front-facing group portrait on finish plaza in front of Utsav Finale Stage */
const FORM_FINALE: ReadonlyArray<readonly [number, number]> = [
  [-0.85, -0.002],
  [0.85, -0.002],
  [-1.95, 0.001],
  [1.95, 0.001],
  [0, 0.0025],
];

const SIDEWALK_CURB_X = 3.22;

function getSquadFormation(p: number, idx: number, out: [number, number]) {
  const j2 = smooth01(rangeProgress(p, 0.252, 0.285));
  const j3 = smooth01(rangeProgress(p, 0.405, 0.442));
  const j4 = smooth01(rangeProgress(p, 0.622, 0.656));
  const j5 = smooth01(rangeProgress(p, 0.78, 0.812));
  const jf = smooth01(rangeProgress(p, 0.918, 0.948));

  let lane = lerp(FORM_1[idx][0], FORM_2[idx][0], j2);
  let du = lerp(FORM_1[idx][1], FORM_2[idx][1], j2);

  lane = lerp(lane, FORM_3[idx][0], j3);
  du = lerp(du, FORM_3[idx][1], j3);

  lane = lerp(lane, FORM_4[idx][0], j4);
  du = lerp(du, FORM_4[idx][1], j4);

  lane = lerp(lane, FORM_5[idx][0], j5);
  du = lerp(du, FORM_5[idx][1], j5);

  lane = lerp(lane, FORM_FINALE[idx][0], jf);
  du = lerp(du, FORM_FINALE[idx][1], jf);

  out[0] = lane;
  out[1] = du;
}

const gaitCurve: ReadonlyArray<readonly [number, number]> = [
  [0.0, 0.0],
  [0.072, 0.0],
  [0.09, 0.38],
  [0.115, 0.52],
  [0.145, 0.78],
  [0.19, 0.78],
  [0.208, 0.0],
  [0.256, 0.0],
  [0.285, 0.72],
  [0.352, 0.75],
  [0.37, 0.0],
  [0.41, 0.0],
  [0.442, 0.78],
  [0.54, 0.78],
  [0.562, 0.0],
  [0.618, 0.0],
  [0.65, 0.78],
  [0.73, 0.78],
  [0.748, 0.0],
  [0.786, 0.0],
  [0.814, 1.0],
  [0.9, 1.0],
  [0.922, 0.42],
  [0.942, 0.0],
  [1.0, 0.0],
];

const scratchForm: [number, number] = [0, 0];

const BATON_HANDOFFS: ReadonlyArray<{
  from: number;
  to: number;
  startP: number;
  endP: number;
}> = [
  { from: 0, to: 1, startP: 0.262, endP: 0.284 }, // Ch2: Arjun -> Meera once she steps onto the road
  { from: 1, to: 2, startP: 0.418, endP: 0.440 }, // Ch3: Meera -> Karthik once he reaches the squad
  { from: 2, to: 3, startP: 0.636, endP: 0.656 }, // Ch4: Karthik -> Rahul once he joins the lineup
  { from: 3, to: 4, startP: 0.792, endP: 0.812 }, // Ch5: Rahul -> Nandini as she takes lead of the V
];

/** Computes deterministic position, lane, ground elevation, yaw, and overlay poses from scroll progress */
export function computeSquadSnapshot(
  p: number,
  h: number,
  outTargets: RunnerChordTarget[]
): { batonFromIdx: number; batonToIdx: number; batonPassT: number; batonGlow: number } {
  const globalGait = sampleCurve(gaitCurve, p);
  const cheer = smooth01(rangeProgress(p, 0.94, 0.96));

  let batonFromIdx = 0;
  let batonToIdx = 0;
  let batonPassT = 0;
  let passFlash = 0;

  for (const pass of BATON_HANDOFFS) {
    if (p >= pass.endP) {
      batonFromIdx = pass.to;
      batonToIdx = pass.to;
      batonPassT = 0;
    } else if (p > pass.startP) {
      batonFromIdx = pass.from;
      batonToIdx = pass.to;
      batonPassT = smooth01(rangeProgress(p, pass.startP, pass.endP));
      passFlash = Math.sin(batonPassT * Math.PI);
      break;
    } else {
      break;
    }
  }

  const batonGlow = clamp(smooth01(rangeProgress(p, 0.14, 0.30)) + 0.35 * passFlash, 0, 1.35);

  const reachByMember = [0, 0, 0, 0, 0];
  for (const pass of BATON_HANDOFFS) {
    const r = bell(p, pass.startP - 0.004, pass.endP + 0.002, 0.26);
    reachByMember[pass.from] = Math.max(reachByMember[pass.from], r);
    reachByMember[pass.to] = Math.max(reachByMember[pass.to], r);
  }

  // Ch3 (Meera -> Karthik) & Ch4 (Karthik -> Rahul) & Courtyard handoff spacing so passer & receiver stay clear
  const ch3Handoff = bell(p, 0.392, 0.438, 0.22);
  const handoffFocus = bell(p, 0.558, 0.616, 0.22);
  const ch4Handoff = bell(p, 0.610, 0.654, 0.22);

  for (let i = 0; i < SQUAD_MEMBERS.length; i++) {
    const spec = SQUAD_MEMBERS[i];
    const tgt = outTargets[i];
    getSquadFormation(p, i, scratchForm);
    const formLane = scratchForm[0];
    const formDu = scratchForm[1];

    if (i === 0) {
      // Arjun starts facing camera, waves in Chapter 1, walks through arch, then leads the relay
      const startTurn = 1 - smooth01(rangeProgress(p, 0.068, 0.088));
      const finaleTurn = smooth01(rangeProgress(p, 0.928, 0.952));
      const chaiGreet = bell(p, 0.224, 0.258);
      const chaiTurn = -bell(p, 0.208, 0.258, 0.22) * 0.55;
      const trackTurn = bell(p, 0.372, 0.412, 0.22) * 0.48;
      const handoffTurn = -handoffFocus * 0.42;

      tgt.u = h + formDu - ch3Handoff * 0.0028 - ch4Handoff * 0.0018;
      tgt.lane = formLane + handoffFocus * 0.42 - ch3Handoff * 0.38 - ch4Handoff * 0.65;
      tgt.groundY = Math.abs(tgt.lane) >= SIDEWALK_CURB_X ? 0.16 : 0;
      tgt.visible = true;
      tgt.joined = 1;
      tgt.gaitCap = globalGait;
      tgt.wave = bell(p, 0.028, 0.072, 0.22);
      tgt.greet = chaiGreet;
      tgt.hop = 0;
      tgt.cheer = cheer;
      tgt.reach = reachByMember[0];
      tgt.headYaw =
        chaiGreet * 0.28 + trackTurn * 0.35 + handoffTurn * 0.35 + finaleTurn * 0.05;
      tgt.headTilt = tgt.wave * 0.1 + chaiGreet * 0.08;
      tgt.look = finaleTurn > 0.5 || startTurn > 0.3 ? 1 : 0.45;
      tgt.yawOffset =
        startTurn * spec.waitYawOffset +
        chaiTurn +
        trackTurn +
        handoffTurn +
        finaleTurn * Math.PI;
    } else {
      const joinT = smooth01(rangeProgress(p, spec.joinStartP, spec.joinEndP));
      const runU = h + formDu;
      const u = lerp(spec.waitU, Math.max(spec.waitU, runU), joinT);
      const lane = lerp(spec.waitLane, formLane, joinT);

      const finaleTurn = smooth01(rangeProgress(p, 0.928, 0.952));
      const lookBackToRoad =
        (1 - joinT) *
        (i === 1
          ? -0.25 * bell(p, 0.2, 0.26, 0.2)
          : i === 2
            ? 0.25 * bell(p, 0.365, 0.42, 0.2)
            : i === 3
              ? -0.25 * bell(p, 0.565, 0.625, 0.2)
              : -0.25 * bell(p, 0.745, 0.79, 0.2));

      let wave = 0;
      let greet = 0;
      let hop = 0;
      const reach = reachByMember[i];
      let handoffTurn = 0;

      if (i === 1) {
        // Meera: idle at Chai Stall, waves to Arjun, receives baton in Ch2 & passes to Karthik in Ch3
        wave = bell(p, 0.208, 0.244, 0.22);
        greet = bell(p, 0.23, 0.255, 0.25);
        handoffTurn = handoffFocus * 0.45;
      } else if (i === 2) {
        // Karthik: confident idle & greet in Marketplace, receives baton in Ch3 & passes to Rahul in Ch4
        greet = bell(p, 0.374, 0.402, 0.22);
      } else if (i === 3) {
        // Rahul: playful stationary hop & cool wave at Festival Courtyard before receiving baton in Ch4
        wave = bell(p, 0.59, 0.614, 0.24);
        hop = bell(p, 0.592, 0.614, 0.3) * 0.7;
      } else if (i === 4) {
        // Nandini: energetic hop & wave outside Talkies Cinema before receiving baton in Ch5
        wave = bell(p, 0.752, 0.774, 0.24);
        hop = bell(p, 0.754, 0.774, 0.28);
      }

      const stepGait = Math.max(globalGait * joinT, 0.45 * Math.sin(Math.PI * joinT));

      tgt.u = u + (i === 2 ? ch3Handoff * 0.0026 : i === 3 ? ch4Handoff * 0.002 : 0);
      tgt.lane =
        i === 1
          ? lane - handoffFocus * 0.42 - ch4Handoff * 0.85
          : i === 2
            ? lane + ch4Handoff * 0.95
            : lane;
      // Smoothly transition foot height down from sidewalk curb (|lane| >= 3.22 -> y=0.16) onto asphalt (0)
      tgt.groundY = 0.16 * smooth01((Math.abs(lane) - 2.95) / 0.55);
      tgt.visible = p >= spec.appearP;
      tgt.joined = joinT;
      tgt.gaitCap = stepGait;
      tgt.wave = wave;
      tgt.greet = greet;
      tgt.hop = hop;
      tgt.cheer = cheer;
      tgt.reach = reach;
      tgt.headYaw = lookBackToRoad + handoffTurn * 0.35;
      tgt.headTilt = wave * 0.08 + hop * 0.12;
      tgt.look = finaleTurn > 0.5 ? 0.95 : 0.45;
      tgt.yawOffset =
        (1 - joinT) * spec.waitYawOffset + handoffTurn + finaleTurn * Math.PI;
    }
  }

  return { batonFromIdx, batonToIdx, batonPassT, batonGlow };
}

/**
 * Chapter-driven cinematic camera keyframes:
 * [p, camFwd, camUp, camRight, lookFwd, lookUp, lookRight, fov]
 * Designed for varied wide establishing, front 3/4, medium intro, side tracking,
 * courtyard handoff, cinema reveal, wide sprint, and finale stage portrait shots.
 */
export const CINEMATIC_CAM_KEYFRAMES: ReadonlyArray<readonly number[]> = [
  // Ch 1 — Start: wide Indian street + Arch establishing shot -> medium Arjun wave -> front 3/4 tracking -> sweep right
  [0.0, -7.8, 3.5, 3.6, 9.5, 2.3, -0.3, 48],
  [0.036, 4.8, 1.95, 2.8, 0.0, 1.35, -0.35, 41],
  [0.068, 5.2, 2.0, 2.5, 0.0, 1.35, -0.35, 41],
  [0.105, 6.2, 2.15, 2.75, -0.4, 1.4, -0.3, 43],
  [0.142, 4.4, 2.4, -3.4, 2.8, 1.5, 0.35, 44],

  // Ch 2 — Ideate (Chai Corner): establishing -> medium 2-character greeting -> side departure track
  [0.18, -7.4, 3.1, -4.0, 8.5, 1.9, 2.0, 45],
  [0.218, 5.4, 1.95, -1.9, 0.2, 1.35, 0.65, 40],
  [0.252, 5.6, 2.0, -1.6, 0.2, 1.35, 0.55, 41],
  [0.295, 1.6, 2.25, -4.4, 2.5, 1.4, 0.15, 44],

  // Ch 3 — Tracks (Marketplace): wide overhead bunting reveal -> Karthik 3/4 front intro -> opposite-side 3-runner track
  [0.345, -7.6, 3.2, 2.5, 9.0, 2.45, -0.2, 47],
  [0.388, 5.2, 1.9, 1.9, -0.2, 1.35, -0.95, 40],
  [0.415, 5.4, 2.0, 2.2, -0.2, 1.35, -0.7, 41],
  [0.465, 2.4, 2.35, 4.4, 1.8, 1.35, -0.2, 44],

  // Ch 4 — Handoff (Festival Courtyard): wide rangoli plaza -> low baton pass close-med -> Rahul intro -> 4-runner depart
  [0.525, -8.4, 4.1, -4.1, 9.0, 1.65, 0.4, 48],
  [0.574, 4.9, 1.78, -1.45, 0.2, 1.18, 0.15, 39],
  [0.606, 5.2, 1.92, 2.2, 0.0, 1.3, 0.65, 41],
  [0.63, 1.2, 2.45, 4.4, 1.5, 1.4, 0.0, 43],
  [0.655, -6.8, 2.7, -2.3, 6.5, 1.5, 0.0, 45],

  // Ch 5 — Sprint (Cinema Square): Talkies marquee reveal -> Nandini intro -> 5-runner front V tracking -> wide dynamic sprint
  [0.718, -7.8, 3.1, -4.1, 9.5, 3.0, 2.6, 47],
  [0.742, 0.4, 2.45, -3.9, 1.5, 1.6, 0.9, 43],
  [0.764, 4.9, 1.9, -1.1, 0.4, 1.35, 1.2, 40],
  [0.815, 7.6, 2.15, 0.4, -1.4, 1.35, 0.0, 44],
  [0.836, 0.5, 2.65, 4.25, 1.5, 1.4, 0.0, 46],
  [0.855, -6.8, 2.55, 3.3, 7.5, 1.6, -0.25, 48],

  // Ch 6 — Finish (Grand Finale): wide finish-arch approach -> smooth plaza orbit -> final front portrait with Stage & Trophy behind
  [0.895, -7.6, 3.25, -2.1, 8.5, 2.0, 0.0, 47],
  [0.935, -2.2, 2.55, 5.0, 2.8, 1.65, 0.0, 44],
  [0.968, -5.2, 2.2, 0.45, 4.2, 1.85, -0.35, 45],
  [1.0, -5.3, 2.25, 0.45, 4.4, 1.9, -0.35, 45],
];

export function sampleCinematicCamChannel(p: number, col: number): number {
  return sampleCurve(
    CINEMATIC_CAM_KEYFRAMES.map((row) => [row[0], row[col]] as const),
    p
  );
}
