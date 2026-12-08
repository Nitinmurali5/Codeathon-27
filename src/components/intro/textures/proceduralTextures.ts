import * as THREE from "three";
import { seededRandom } from "../RelayTrack";
import { STREET_PALETTE } from "../street/streetPalette";

const textureCache = new Map<string, THREE.CanvasTexture>();
const materialCache = new Map<string, THREE.Material>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function registerTex(
  key: string,
  canvas: HTMLCanvasElement,
  opts: { repeatX?: number; repeatY?: number; srgb?: boolean } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (opts.repeatX || opts.repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getCachedStandardMaterial(
  key: string,
  factory: () => THREE.Material
): THREE.Material {
  const hit = materialCache.get(key);
  if (hit) return hit;
  const mat = factory();
  materialCache.set(key, mat);
  return mat;
}

/** Subtle weathered lime-plaster wall texture with soft architectural frieze & base wash */
export function getPlasterTexture(wallHex: string, borderHex: string): THREE.CanvasTexture {
  const key = `plaster3:${wallHex}:${borderHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRandom(wallHex.charCodeAt(1) * 97 + borderHex.charCodeAt(1));

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle sunlit lime-plaster brushstroke mottling
  for (let i = 0; i < 84; i++) {
    ctx.fillStyle = rand() > 0.45 ? "rgba(255,248,235,0.055)" : "rgba(36,32,30,0.032)";
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 14 + rand() * 32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft lower plinth dust & ambient contact gradient
  const grad = ctx.createLinearGradient(0, 192, 0, 256);
  grad.addColorStop(0, "rgba(36,32,30,0)");
  grad.addColorStop(1, "rgba(36,32,30,0.12)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 192, 256, 64);

  // Crisp upper cornice shadow & painted frieze band
  ctx.fillStyle = "rgba(36,32,30,0.1)";
  ctx.fillRect(0, 21, 256, 5);
  ctx.fillStyle = borderHex;
  ctx.globalAlpha = 0.78;
  ctx.fillRect(0, 14, 256, 7);
  ctx.globalAlpha = 1;

  return registerTex(key, canvas, { repeatX: 1, repeatY: 1 });
}

/** Painted wooden mullion window glazing texture with subtle diagonal sky reflection */
export function getWindowGlassTexture(): THREE.CanvasTexture {
  const key = "winGlass:v1";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(64, 128);
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#1D314C");
  grad.addColorStop(1, "#2E4B6E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);

  // Soft diagonal sky specular highlight
  ctx.fillStyle = "rgba(255, 244, 222, 0.16)";
  ctx.beginPath();
  ctx.moveTo(6, 12);
  ctx.lineTo(28, 12);
  ctx.lineTo(14, 96);
  ctx.lineTo(2, 96);
  ctx.closePath();
  ctx.fill();

  // Warm cross mullions
  ctx.fillStyle = "#5B3B28";
  ctx.fillRect(30, 0, 4, 128);
  ctx.fillRect(0, 62, 64, 4);

  return registerTex(key, canvas);
}

/** Weathered heritage brick texture (muted mortar & subtle tone variation) */
export function getBrickTexture(
  brickHex: string,
  mortarHex: string = STREET_PALETTE.pavementStone
): THREE.CanvasTexture {
  const key = `brick2:${brickHex}:${mortarHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRandom(brickHex.charCodeAt(1) * 53);

  ctx.fillStyle = mortarHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 10;
  const cols = 5;
  const rowH = 256 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 ? colW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = brickHex;
      ctx.globalAlpha = 0.78 + rand() * 0.22;
      ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }
  ctx.globalAlpha = 1;

  // Soft plaster wash over patches of brick
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = "rgba(255,241,208,0.08)";
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 18 + rand() * 26, 0, Math.PI * 2);
    ctx.fill();
  }

  return registerTex(key, canvas, { repeatX: 1.5, repeatY: 1.5 });
}

/** Carved Indian wooden door texture with recessed panels & brass studs */
export function getWoodenDoorTexture(woodHex: string = STREET_PALETTE.woodTeak): THREE.CanvasTexture {
  const key = `door:${woodHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(128, 256);
  ctx.fillStyle = woodHex;
  ctx.fillRect(0, 0, 128, 256);

  // Subtle wood grain
  ctx.fillStyle = "rgba(20,12,8,0.14)";
  for (let x = 4; x < 128; x += 9) {
    ctx.fillRect(x, 0, 2, 256);
  }

  // Center double-door seam
  ctx.fillStyle = STREET_PALETTE.charcoal;
  ctx.fillRect(62, 0, 4, 256);

  // Carved panels on left & right leaves
  ctx.strokeStyle = STREET_PALETTE.woodLight;
  ctx.lineWidth = 4;
  for (const x of [12, 74]) {
    ctx.strokeRect(x, 18, 42, 92);
    ctx.strokeRect(x, 132, 42, 104);
  }

  // Brass door knockers / studs
  ctx.fillStyle = STREET_PALETTE.mustard;
  for (const x of [50, 78]) {
    ctx.beginPath();
    ctx.arc(x, 122, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  return registerTex(key, canvas);
}

/** Striped cloth shop awning with scalloped hem */
export function getAwningTexture(stripeA: string, stripeB: string): THREE.CanvasTexture {
  const key = `awning2:${stripeA}:${stripeB}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const stripes = 8;
  const sw = 256 / stripes;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(i * sw, 0, sw, 256);
  }

  // Gentle cloth weave + sun fade
  ctx.fillStyle = "rgba(255,248,230,0.08)";
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = "rgba(36, 32, 30, 0.05)";
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 256, 1.5);
  }

  // Scalloped hem band
  ctx.fillStyle = STREET_PALETTE.charcoal;
  ctx.fillRect(0, 228, 256, 5);
  ctx.fillStyle = STREET_PALETTE.mustard;
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.arc(x, 244, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  return registerTex(key, canvas);
}

/** Corrugated roll-up metal shop shutter */
export function getShutterTexture(
  baseHex: string,
  stripeHex: string = STREET_PALETTE.mustard
): THREE.CanvasTexture {
  const key = `shutter2:${baseHex}:${stripeHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 14) {
    ctx.fillStyle = "rgba(255,241,208,0.14)";
    ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = "rgba(36,32,30,0.22)";
    ctx.fillRect(0, y + 9, 256, 5);
  }

  // Painted center stripe
  ctx.fillStyle = stripeHex;
  ctx.fillRect(22, 110, 212, 32);
  ctx.strokeStyle = STREET_PALETTE.charcoal;
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 110, 212, 32);

  return registerTex(key, canvas);
}

/** Hand-painted Indian shop signboard with optional Tamil + English text */
export function getHandPaintedSignTexture(opts: {
  title: string;
  subtitle?: string;
  tamil?: string;
  bg?: string;
  fg?: string;
  border?: string;
  accent?: string;
}): THREE.CanvasTexture {
  const {
    title,
    subtitle = "",
    tamil = "",
    bg = STREET_PALETTE.mustard,
    fg = STREET_PALETTE.charcoal,
    border = STREET_PALETTE.vermilion,
    accent = STREET_PALETTE.teal,
  } = opts;

  const key = `sign2:${title}:${subtitle}:${tamil}:${bg}:${fg}:${border}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 192);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);

  // Hand-painted double frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 152);

  // Corner lotus medallions
  for (const [cx, cy] of [
    [36, 36],
    [476, 36],
    [36, 156],
    [476, 156],
  ]) {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = STREET_PALETTE.cream;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (tamil) {
    ctx.font = '700 24px "Noto Sans Tamil", "Latha", system-ui, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(tamil, 256, 48, 390);
  }

  const fontSize = title.length > 20 ? 28 : title.length > 16 ? 34 : title.length > 12 ? 40 : 48;
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;

  const mainY = tamil ? 96 : subtitle ? 82 : 98;
  ctx.fillStyle = border;
  ctx.fillText(title, 258, mainY + 3, 420);
  ctx.fillStyle = fg;
  ctx.fillText(title, 256, mainY, 420);

  if (subtitle) {
    ctx.font = "700 18px monospace";
    ctx.fillStyle = tamil ? fg : accent;
    ctx.fillText(`✦ ${subtitle} ✦`, 256, tamil ? 142 : 136, 420);
  }

  return registerTex(key, canvas);
}

/** Hand-painted retro Indian cinema poster */
export function getRetroCinemaPosterTexture(variant: number): THREE.CanvasTexture {
  const posters = [
    { title: "CODEATHON 27", tag: "8 HRS NON-STOP", bg: STREET_PALETTE.vermilion, rays: STREET_PALETTE.mustard, accent: STREET_PALETTE.teal },
    { title: "MADRAS EXPRESS", tag: "HOUSEFULL!", bg: STREET_PALETTE.teal, rays: STREET_PALETTE.cream, accent: STREET_PALETTE.raniPink },
    { title: "MIDNIGHT RELAY", tag: "MEGA PREMIERE", bg: STREET_PALETTE.indigoWall, rays: STREET_PALETTE.raniPink, accent: STREET_PALETTE.mustard },
    { title: "DESI BUILDERS", tag: "SUPERHIT EDITION", bg: STREET_PALETTE.terracotta, rays: STREET_PALETTE.mustard, accent: STREET_PALETTE.vermilion },
  ];
  const p = posters[variant % posters.length];
  const key = `poster2:${variant % posters.length}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 384);
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, 256, 384);

  // Retro sunburst rays
  ctx.save();
  ctx.translate(128, 170);
  ctx.fillStyle = p.rays;
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-15, -240);
    ctx.lineTo(15, -240);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;

  // Dramatic retro hero emblem
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(128, 168, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = STREET_PALETTE.charcoal;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = STREET_PALETTE.cream;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 === 0 ? 42 : 19;
    const x = 128 + Math.cos(a) * r;
    const y = 168 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = STREET_PALETTE.mustard;
  ctx.lineWidth = 9;
  ctx.strokeRect(8, 8, 240, 368);
  ctx.strokeStyle = STREET_PALETTE.charcoal;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 220, 348);

  ctx.fillStyle = STREET_PALETTE.mustard;
  ctx.fillRect(26, 28, 204, 34);
  ctx.fillStyle = STREET_PALETTE.charcoal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 16px monospace";
  ctx.fillText(p.tag, 128, 45);

  ctx.fillStyle = STREET_PALETTE.charcoal;
  ctx.fillRect(22, 274, 212, 82);
  ctx.fillStyle = STREET_PALETTE.mustard;
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText(p.title, 128, 306, 196);
  ctx.fillStyle = STREET_PALETTE.cream;
  ctx.font = "700 13px monospace";
  ctx.fillText("✦ MATINEE & NIGHT ✦", 128, 338);

  return registerTex(key, canvas);
}

/** Hand-painted street wall murals (used selectively on side-alley & gable walls) */
export function getWallMuralTexture(variant = 0): THREE.CanvasTexture {
  const key = `mural:${variant % 2}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  const bg = variant % 2 === 0 ? STREET_PALETTE.cream : STREET_PALETTE.teal;
  const fg = variant % 2 === 0 ? STREET_PALETTE.vermilion : STREET_PALETTE.mustard;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Decorative folk border
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);

  // Stylized lotus & sunburst folk art
  ctx.fillStyle = STREET_PALETTE.mustard;
  ctx.beginPath();
  ctx.arc(256, 128, 72, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? STREET_PALETTE.raniPink : STREET_PALETTE.vermilion;
    ctx.beginPath();
    ctx.ellipse(
      256 + Math.cos(a) * 86,
      128 + Math.sin(a) * 86,
      26,
      12,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.fillStyle = STREET_PALETTE.charcoal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 28px system-ui, sans-serif";
  ctx.fillText(variant % 2 === 0 ? "BUILD · CREATE" : "KALA STREET", 256, 128);

  return registerTex(key, canvas);
}

/** Decorative floral border / truck-art panel texture */
export function getFloralMotifTexture(
  bgHex: string = STREET_PALETTE.teal,
  petalHex: string = STREET_PALETTE.raniPink
): THREE.CanvasTexture {
  const key = `floral2:${bgHex}:${petalHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = STREET_PALETTE.mustard;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 240);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const cx = 64 + col * 128;
      const cy = 64 + row * 128;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? petalHex : STREET_PALETTE.cream;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(a) * 24,
          cy + Math.sin(a) * 24,
          13,
          7,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = STREET_PALETTE.mustard;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return registerTex(key, canvas, { repeatX: 1, repeatY: 1 });
}

/** Symmetrical transparent Rangoli / Kolam ground pattern */
export function getRangoliTexture(variant = 0): THREE.CanvasTexture {
  const palettes = [
    [STREET_PALETTE.mustard, STREET_PALETTE.vermilion, STREET_PALETTE.raniPink, STREET_PALETTE.cream, STREET_PALETTE.teal],
    [STREET_PALETTE.raniPink, STREET_PALETTE.mustard, STREET_PALETTE.teal, STREET_PALETTE.cream, STREET_PALETTE.vermilion],
  ];
  const cols = palettes[variant % palettes.length];
  const key = `rangoli2:${variant % palettes.length}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.fillStyle = cols[0];
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 204, cy + Math.sin(a) * 204, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cols[3];
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const [r, c] of [
    [196, cols[1]],
    [164, cols[4]],
    [126, cols[2]],
  ] as [number, string][]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? cols[3] : cols[0];
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(36, -90, 0, -148);
    ctx.quadraticCurveTo(-36, -90, 0, -34);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = cols[1];
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cols[0];
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();

  return registerTex(key, canvas);
}

/** Natural weathered stone slab pavement texture with soft bevel & joint AO */
export function getStonePavementTexture(
  baseHex: string = STREET_PALETTE.pavementStone,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const key = `stonePav2:${baseHex}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRandom(41);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 4;
  const cols = 4;
  const rw = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const shift = r % 2 ? cw * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = rand() > 0.48 ? "rgba(255,248,235,0.09)" : "rgba(36,32,30,0.055)";
      ctx.fillRect(c * cw + shift + 2, r * rw + 2, cw - 4, rw - 4);
      // Subtle top-left sunlit stone bevel
      ctx.fillStyle = "rgba(255,249,235,0.1)";
      ctx.fillRect(c * cw + shift + 2, r * rw + 2, cw - 4, 2);
      ctx.strokeStyle = "rgba(36,32,30,0.18)";
      ctx.lineWidth = 2;
      ctx.strokeRect(c * cw + shift, r * rw, cw, rw);
    }
  }

  return registerTex(key, canvas, { repeatX, repeatY });
}

/** Selective heritage decorative pavement tile (for courtyards & cinema square) */
export function getTilePavementTexture(
  baseHex: string = STREET_PALETTE.sandstone,
  accentHex: string = STREET_PALETTE.terracotta,
  repeatX = 2,
  repeatY = 2
): THREE.CanvasTexture {
  const key = `tile2:${baseHex}:${accentHex}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(36,32,30,0.22)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const cx = 64 + tx * 128;
      const cy = 64 + ty * 128;
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 30);
      ctx.lineTo(cx + 30, cy);
      ctx.lineTo(cx, cy + 30);
      ctx.lineTo(cx - 30, cy);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  return registerTex(key, canvas, { repeatX, repeatY });
}

/** Weathered Indian pedestrian street asphalt with subtle grain, worn dashes & curb gutter AO */
export function getRoadTexture(): THREE.CanvasTexture {
  const key = "road3:pedestrian";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRandom(88);

  ctx.fillStyle = STREET_PALETTE.roadAsphalt;
  ctx.fillRect(0, 0, 256, 256);

  // Soft low-contrast aggregate patches (avoid harsh high-frequency shimmer)
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,244,225,0.028)" : "rgba(20,18,16,0.065)";
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 4 + rand() * 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle weathered chalk/paint center guide dashes (faint worn pedestrian lane cue)
  ctx.fillStyle = "rgba(255, 241, 208, 0.14)";
  ctx.fillRect(125, 24, 6, 48);
  ctx.fillRect(125, 152, 6, 48);

  // Warm sandstone dust & curb-gutter contact shading on both street edges
  const leftEdge = ctx.createLinearGradient(0, 0, 32, 0);
  leftEdge.addColorStop(0, "rgba(36,32,30,0.28)");
  leftEdge.addColorStop(0.28, "rgba(185,168,146,0.28)");
  leftEdge.addColorStop(1, "rgba(185,168,146,0)");
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 0, 32, 256);

  const rightEdge = ctx.createLinearGradient(224, 0, 256, 0);
  rightEdge.addColorStop(0, "rgba(185,168,146,0)");
  rightEdge.addColorStop(0.72, "rgba(185,168,146,0.28)");
  rightEdge.addColorStop(1, "rgba(36,32,30,0.28)");
  ctx.fillStyle = rightEdge;
  ctx.fillRect(224, 0, 32, 256);

  return registerTex(key, canvas, { repeatX: 1, repeatY: 1 });
}

/** Cutout decorative Indian jaali lattice pattern for balcony railings & screens */
export function getJaaliPatternTexture(
  stoneHex: string = STREET_PALETTE.cream,
  gapHex: string = STREET_PALETTE.charcoal
): THREE.CanvasTexture {
  const key = `jaali:${stoneHex}:${gapHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = stoneHex;
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = gapHex;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const cx = 22 + col * 42;
      const cy = 32 + row * 64;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18);
      ctx.lineTo(cx + 14, cy);
      ctx.lineTo(cx, cy + 18);
      ctx.lineTo(cx - 14, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  return registerTex(key, canvas);
}

/** Colourful hanging Kirana shop snack/sachet strip texture */
export function getSachetStripTexture(variant = 0): THREE.CanvasTexture {
  const key = `sachet:${variant % 2}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(64, 256);
  ctx.clearRect(0, 0, 64, 256);
  const cols =
    variant % 2 === 0
      ? [STREET_PALETTE.vermilion, STREET_PALETTE.mustard, STREET_PALETTE.raniPink]
      : [STREET_PALETTE.teal, STREET_PALETTE.mustard, STREET_PALETTE.vermilion];

  // Center hanging string
  ctx.fillStyle = STREET_PALETTE.charcoal;
  ctx.fillRect(30, 0, 4, 256);

  for (let i = 0; i < 6; i++) {
    const y = 8 + i * 40;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(10, y, 44, 32);
    ctx.strokeStyle = STREET_PALETTE.cream;
    ctx.lineWidth = 2;
    ctx.strokeRect(12, y + 2, 40, 28);
    ctx.fillStyle = STREET_PALETTE.cream;
    ctx.fillRect(18, y + 10, 28, 8);
  }

  return registerTex(key, canvas);
}

/** Soft radial ambient ground contact shadow texture with tight umbra & silky penumbra */
export function getContactShadowTexture(): THREE.CanvasTexture {
  const key = "shadow:contact2";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, "rgba(36, 32, 30, 0.5)");
  grad.addColorStop(0.35, "rgba(36, 32, 30, 0.28)");
  grad.addColorStop(0.7, "rgba(36, 32, 30, 0.08)");
  grad.addColorStop(1, "rgba(36, 32, 30, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  return registerTex(key, canvas);
}

export function disposeStreetTextures(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
  materialCache.forEach((mat) => mat.dispose());
  materialCache.clear();
}
