import { SplitHeading } from "./MotionPrimitives";

export default function SectionHeading({
  label,
  title,
  sub,
  dark = false,
  align = "left",
}: {
  label: string;
  title: string;
  sub?: string;
  dark?: boolean;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-5xl text-center" : "w-full"}>
      <span
        className={`label inline-flex items-center gap-2 ${
          dark ? "text-[var(--sun)]" : "text-[var(--crimson)]"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            dark ? "bg-[var(--sun)]" : "bg-[var(--crimson)]"
          }`}
        />
        {label}
      </span>
      <SplitHeading
        text={title}
        className={`mt-3 font-display text-[clamp(26px,4vw,60px)] leading-[0.96] tracking-[-0.03em] ${
          dark ? "text-[var(--cream)]" : "text-[var(--ink)]"
        }`}
      />
      {sub && (
        <p
          className={`mt-4 text-base font-medium leading-relaxed sm:text-[19px] ${
            centered ? "mx-auto max-w-xl" : "max-w-2xl"
          } ${dark ? "text-[var(--cream)]/90" : "text-[var(--ink)]/85"}`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}
