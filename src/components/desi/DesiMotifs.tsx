import type { ReactNode } from "react";

export type BandSurface =
  | "cream"
  | "paper"
  | "mustard"
  | "teal"
  | "vermilion"
  | "charcoal";

const BAND_CLASS: Record<BandSurface, string> = {
  cream: "band-cream",
  paper: "band-paper",
  mustard: "band-mustard",
  teal: "band-teal",
  vermilion: "band-vermilion",
  charcoal: "band-charcoal",
};

/** Full-width colour-blocked section container with optional halftone overlay */
export function ColorBand({
  children,
  surface = "cream",
  id,
  halftone = false,
  className = "",
}: {
  children: ReactNode;
  surface?: BandSurface;
  id?: string;
  halftone?: boolean;
  className?: string;
}) {
  const isDark =
    surface === "charcoal" || surface === "teal" || surface === "vermilion";
  return (
    <section
      id={id}
      className={`relative overflow-hidden ${BAND_CLASS[surface]} ${className}`}
    >
      {halftone && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 opacity-35 ${
            isDark ? "desi-halftone-light" : "desi-halftone"
          }`}
        />
      )}
      <div className="relative z-10">{children}</div>
    </section>
  );
}

/** Geometric 8-petal floral diamond ornament inspired by Indian craft & matchbox art */
export function LotusMotif({
  size = 24,
  color = "#D93828",
  centerColor = "#F4B942",
  stroke = "#24201E",
  className = "",
}: {
  size?: number;
  color?: string;
  centerColor?: string;
  stroke?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round">
        <polygon points="16,2 19,11 16,16 13,11" fill={color} />
        <polygon points="16,30 19,21 16,16 13,21" fill={color} />
        <polygon points="2,16 11,13 16,16 11,19" fill={color} />
        <polygon points="30,16 21,13 16,16 21,19" fill={color} />
        <polygon points="6,6 13,10 16,16 10,13" fill={centerColor} />
        <polygon points="26,6 22,13 16,16 19,10" fill={centerColor} />
        <polygon points="6,26 10,19 16,16 13,22" fill={centerColor} />
        <polygon points="26,26 19,22 16,16 22,19" fill={centerColor} />
        <circle cx="16" cy="16" r="3" fill={stroke} />
      </g>
    </svg>
  );
}

/** Retro Indian cinema & vintage matchbox radial sunburst medallion */
export function SunburstBadge({
  children,
  size = 176,
  rayColor = "#F4B942",
  ringColor = "#D93828",
  coreBg = "#FFF8E7",
  stroke = "#24201E",
  className = "",
}: {
  children?: ReactNode;
  size?: number;
  rayColor?: string;
  ringColor?: string;
  coreBg?: string;
  stroke?: string;
  className?: string;
}) {
  const rays = Array.from({ length: 16 });
  return (
    <div
      className={`relative inline-grid place-items-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <g transform="translate(60 60)">
          {rays.map((_, i) => (
            <polygon
              key={i}
              points="-4,-56 4,-56 2,-36 -2,-36"
              fill={i % 2 === 0 ? rayColor : ringColor}
              stroke={stroke}
              strokeWidth="1"
              transform={`rotate(${i * 22.5})`}
            />
          ))}
        </g>
        <circle
          cx="60"
          cy="60"
          r="40"
          fill={coreBg}
          stroke={stroke}
          strokeWidth="2.2"
        />
        <circle
          cx="60"
          cy="60"
          r="35.5"
          fill="none"
          stroke={ringColor}
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
      </svg>
      <div className="relative z-10 flex max-w-[54%] flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}

/** Hand-painted Indian street directional arrow graphic */
export function StreetArrow({
  color = "currentColor",
  accent = "#F4B942",
  className = "w-8 h-4",
}: {
  color?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 20"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      <path
        d="M2 10 L36 10 M29 3 L40 10 L29 17"
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <polygon points="4,10 10,6 10,14" fill={accent} />
    </svg>
  );
}

/** Geometric corner ornaments derived from matchbox packaging & Indian signage */
export function CornerOrnaments({
  color = "currentColor",
  size = 18,
}: {
  color?: string;
  size?: number;
}) {
  const bracket = (pos: string, rot: number) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`pointer-events-none absolute ${pos}`}
      style={{ transform: `rotate(${rot}deg)` }}
    >
      <path
        d="M2 18 L2 2 L18 2"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
      />
      <polygon points="7,7 12,7 7,12" fill={color} />
    </svg>
  );

  return (
    <>
      {bracket("left-2.5 top-2.5", 0)}
      {bracket("right-2.5 top-2.5", 90)}
      {bracket("right-2.5 bottom-2.5", 180)}
      {bracket("left-2.5 bottom-2.5", 270)}
    </>
  );
}

/** Authentic Indian truck-art repeating geometric border trim */
export function TruckArtBorder({
  className = "",
  bg = "#24201E",
}: {
  className?: string;
  bg?: string;
}) {
  const patternColors = ["#F4B942", "#D93828", "#087E83", "#FFF1D0"];
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden border-y-2 border-[var(--charcoal)] ${className}`}
      style={{ background: bg }}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between">
        {Array.from({ length: 32 }).map((_, i) => (
          <svg
            key={i}
            viewBox="0 0 36 16"
            className="h-3.5 w-full shrink-0"
            preserveAspectRatio="none"
          >
            <polygon
              points="18,1 35,8 18,15 1,8"
              fill={patternColors[i % patternColors.length]}
              stroke="#24201E"
              strokeWidth="1.2"
            />
            <circle cx="18" cy="8" r="2.2" fill="#24201E" />
          </svg>
        ))}
      </div>
    </div>
  );
}

/** Festival pennant / toran strip with crisp graphic silhouette */
export function ToranDivider({
  accent = "#F4B942",
  secondary = "#D93828",
  tertiary = "#087E83",
  className = "",
}: {
  accent?: string;
  secondary?: string;
  tertiary?: string;
  className?: string;
}) {
  const colors = [secondary, accent, tertiary, "#E83E8C"];
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden border-y-2 border-[var(--charcoal)] bg-[var(--paper)] ${className}`}
    >
      <div className="mx-auto flex max-w-[1600px] items-stretch justify-between">
        {Array.from({ length: 28 }).map((_, i) => (
          <svg
            key={i}
            viewBox="0 0 40 16"
            className="h-3 w-full shrink-0 sm:h-3.5"
            preserveAspectRatio="none"
          >
            <polygon
              points="0,0 40,0 20,14"
              fill={colors[i % colors.length]}
              stroke="#24201E"
              strokeWidth="1.3"
            />
            <circle cx="20" cy="4.5" r="1.6" fill="#24201E" />
          </svg>
        ))}
      </div>
    </div>
  );
}

/** Vintage Indian matchbox packaging container with inset pinstripe & corner ornaments */
export function MatchboxFrame({
  children,
  className = "",
  bg = "var(--paper)",
  headerLabel,
  headerBg = "var(--vermilion)",
  headerFg = "var(--cream)",
}: {
  children: ReactNode;
  className?: string;
  bg?: string;
  headerLabel?: string;
  headerBg?: string;
  headerFg?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[6px] border-2 border-[var(--charcoal)] p-2 ${className}`}
      style={{ background: bg }}
    >
      <div className="relative h-full w-full rounded-[3px] border border-[var(--charcoal)]/45">
        <CornerOrnaments color="var(--vermilion)" size={14} />
        {headerLabel && (
          <div
            className="flex items-center justify-between border-b-2 border-[var(--charcoal)] px-4 py-1.5"
            style={{ background: headerBg, color: headerFg }}
          >
            <span className="label text-[10px]">{headerLabel}</span>
            <span aria-hidden="true" className="text-[10px]">
              ◆
            </span>
          </div>
        )}
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

/** Hand-painted Indian shop signboard with double inner rule & brass studs */
export function SignboardPanel({
  children,
  className = "",
  bg = "var(--paper)",
  accentBar,
}: {
  children: ReactNode;
  className?: string;
  bg?: string;
  accentBar?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[8px] border-2 border-[var(--charcoal)] ${className}`}
      style={{ background: bg }}
    >
      {accentBar && (
        <span
          aria-hidden="true"
          className="block h-2 w-full border-b-2 border-[var(--charcoal)]"
          style={{ background: accentBar }}
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-[4px] border border-[var(--charcoal)]/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3.5 h-1.5 w-1.5 rotate-45 bg-[var(--vermilion)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3.5 h-1.5 w-1.5 rotate-45 bg-[var(--vermilion)]"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/** Retro perforated Indian cinema / railway ticket frame */
export function RetroTicket({
  children,
  className = "",
  stub,
  stubBg = "var(--mustard)",
  stubText = "var(--charcoal)",
}: {
  children: ReactNode;
  className?: string;
  stub?: ReactNode;
  stubBg?: string;
  stubText?: string;
}) {
  return (
    <div
      className={`desi-ticket relative flex flex-col overflow-hidden sm:flex-row ${className}`}
    >
      <div className="relative flex-1 p-6 sm:p-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border border-dashed border-[var(--charcoal)]/25"
        />
        <div className="relative z-10">{children}</div>
      </div>
      {stub && (
        <div
          className="relative flex shrink-0 flex-row items-center justify-between gap-4 border-t-2 border-dashed border-[var(--charcoal)] px-6 py-4 sm:w-44 sm:flex-col sm:justify-center sm:border-l-2 sm:border-t-0 sm:py-6 sm:text-center"
          style={{ background: stubBg, color: stubText }}
        >
          <span
            aria-hidden="true"
            className="hidden h-4 w-4 rounded-full border-2 border-[var(--charcoal)] bg-[var(--cream)] sm:absolute sm:-left-[9px] sm:-top-2 sm:block"
          />
          <span
            aria-hidden="true"
            className="hidden h-4 w-4 rounded-full border-2 border-[var(--charcoal)] bg-[var(--cream)] sm:absolute sm:-bottom-2 sm:-left-[9px] sm:block"
          />
          {stub}
        </div>
      )}
    </div>
  );
}

/** Flat editorial information block — crisp top rule + left accent, zero card enclosure */
export function EditorialBlock({
  children,
  accent = "var(--vermilion)",
  className = "",
}: {
  children: ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <div
      className={`border-t-2 border-current/25 pl-4 pt-4 ${className}`}
      style={{ borderLeft: `4px solid ${accent}` }}
    >
      {children}
    </div>
  );
}

/** Crisp matchbox print stamp label (flat ink register) */
export function StickerBadge({
  children,
  bg = "var(--mustard)",
  fg = "var(--charcoal)",
  tilt = "0deg",
  className = "",
}: {
  children: ReactNode;
  bg?: string;
  fg?: string;
  tilt?: string;
  className?: string;
}) {
  return (
    <span
      className={`desi-sticker ${className}`}
      style={{ background: bg, color: fg, transform: `rotate(${tilt})` }}
    >
      <span aria-hidden="true" className="text-[9px] leading-none opacity-80">
        ◆
      </span>
      {children}
    </span>
  );
}

/** Compact flat signage metric strip without cartoon shadow boxes */
export function StreetMetaChip({
  label,
  value,
  accent = "var(--vermilion)",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[4px] border-2 border-[var(--charcoal)] bg-[var(--paper)] px-3.5 py-2">
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rotate-45 border border-[var(--charcoal)]"
        style={{ background: accent }}
      />
      <div className="leading-tight">
        <div className="text-[10px] font-extrabold tracking-widest text-[var(--ink-muted)] uppercase">
          {label}
        </div>
        <div className="font-display text-xl leading-none text-[var(--charcoal)]">
          {value}
        </div>
      </div>
    </div>
  );
}
