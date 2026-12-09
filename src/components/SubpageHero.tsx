import type { ReactNode } from "react";
import { RevealBlock, SplitHeading } from "./MotionPrimitives";
import {
  MatchboxFrame,
  StickerBadge,
  SunburstBadge,
  ToranDivider,
  TruckArtBorder,
} from "./desi/DesiMotifs";

export type HeroSurface = "cream" | "mustard" | "teal" | "charcoal";
export type HeroMotif = "sunburst" | "ticket" | "truck";

const HERO_SURFACE_CLASS: Record<HeroSurface, string> = {
  cream: "bg-[var(--cream)] text-[var(--charcoal)]",
  mustard: "bg-[var(--mustard)] text-[var(--charcoal)]",
  teal: "bg-[var(--teal)] text-[var(--cream)]",
  charcoal: "bg-[var(--charcoal)] text-[var(--cream)]",
};

export default function SubpageHero({
  label,
  title,
  sub,
  actions,
  badgeText = "'27",
  surface = "cream",
  motif = "sunburst",
}: {
  label?: string;
  title: string;
  sub: string;
  actions?: ReactNode;
  badgeText?: string;
  surface?: HeroSurface;
  motif?: HeroMotif;
}) {
  const isDark = surface === "teal" || surface === "charcoal";

  return (
    <section
      className={`relative w-full overflow-hidden pt-24 sm:pt-28 ${HERO_SURFACE_CLASS[surface]}`}
    >
      {/* Subtle printed halftone corner accent */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 top-12 h-64 w-64 opacity-40 ${
          isDark ? "desi-halftone-light" : "desi-halftone"
        }`}
      />

      <div className="mx-auto grid w-full max-w-[1500px] items-end gap-8 px-5 pb-10 sm:px-10 sm:pb-14 lg:grid-cols-[1.5fr_0.5fr] lg:px-16">
        <div>
          {label && (
            <RevealBlock variant="pop">
              <StickerBadge
                bg={isDark ? "var(--mustard)" : "var(--charcoal)"}
                fg={isDark ? "var(--charcoal)" : "var(--cream)"}
              >
                {label}
              </StickerBadge>
            </RevealBlock>
          )}

          <SplitHeading
            as="h1"
            text={title}
            delay={0.05}
            className={`${label ? "mt-3 " : ""}font-display text-[clamp(50px,7.5vw,116px)] leading-[0.84] tracking-[0.01em] ${
              isDark ? "text-[var(--cream)]" : "text-[var(--charcoal)]"
            }`}
          />

          <p
            className={`mt-3.5 max-w-xl text-base font-medium leading-relaxed sm:text-[18px] ${
              isDark ? "text-[var(--cream)]/90" : "text-[var(--ink-muted)]"
            }`}
          >
            {sub}
          </p>

          {actions && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {actions}
            </div>
          )}
        </div>

        <RevealBlock
          variant="pop"
          delay={0.12}
          className="hidden items-center justify-end lg:flex"
        >
          {motif === "sunburst" && (
            <SunburstBadge
              size={180}
              rayColor={surface === "mustard" ? "#D93828" : "#F4B942"}
              ringColor={surface === "teal" ? "#FFF1D0" : "#087E83"}
              coreBg="#FFF8E7"
            >
              <span className="text-[9px] font-extrabold tracking-[0.2em] text-[var(--vermilion)] uppercase">
                EDITION
              </span>
              <span className="font-display text-5xl leading-none text-[var(--charcoal)]">
                {badgeText}
              </span>
            </SunburstBadge>
          )}

          {motif === "ticket" && (
            <MatchboxFrame
              bg="var(--paper)"
              headerLabel="CODEATHON"
              headerBg="var(--vermilion)"
              headerFg="var(--cream)"
              className="w-48"
            >
              <div className="px-4 py-6 text-center text-[var(--charcoal)]">
                <span className="label block text-[9px] text-[var(--teal)]">
                  OFFICIAL ENTRY
                </span>
                <span className="mt-1 block font-display text-5xl leading-none">
                  {badgeText}
                </span>
              </div>
            </MatchboxFrame>
          )}

          {motif === "truck" && (
            <div className="border-2 border-[var(--charcoal)] bg-[var(--paper)] px-6 py-5 text-center text-[var(--charcoal)]">
              <div className="border border-[var(--vermilion)] px-5 py-4">
                <span className="label block text-[10px] text-[var(--vermilion)]">
                  STAMP
                </span>
                <span className="mt-1 block font-display text-5xl leading-none">
                  {badgeText}
                </span>
              </div>
            </div>
          )}
        </RevealBlock>
      </div>

      {motif === "truck" ? <TruckArtBorder /> : <ToranDivider />}
    </section>
  );
}
