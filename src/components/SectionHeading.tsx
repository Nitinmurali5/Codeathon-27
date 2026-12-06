import { SplitHeading } from "./MotionPrimitives";

export default function SectionHeading({
  label,
  title,
  sub,
  dark = false,
  align = "left",
  variant = "editorial",
}: {
  label: string;
  title: string;
  sub?: string;
  dark?: boolean;
  align?: "left" | "center";
  variant?: "editorial" | "poster" | "signage";
}) {
  const centered = align === "center";

  const sizeClass =
    variant === "poster"
      ? "text-[clamp(44px,6.4vw,98px)] leading-[0.84]"
      : variant === "signage"
        ? "text-[clamp(36px,5vw,76px)] leading-[0.88]"
        : "text-[clamp(38px,5.4vw,84px)] leading-[0.87]";

  return (
    <div className={centered ? "mx-auto max-w-5xl text-center" : "w-full"}>
      <div
        className={`inline-flex items-center gap-2.5 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-[2px] w-6 ${
            dark ? "bg-[var(--mustard)]" : "bg-[var(--vermilion)]"
          }`}
        />
        <span
          className={`label inline-flex items-center gap-2 ${
            dark ? "text-[var(--mustard)]" : "text-[var(--vermilion)]"
          }`}
        >
          <span aria-hidden="true" className="text-[9px]">
            ◆
          </span>
          <span>{label}</span>
        </span>
        {centered && (
          <span
            aria-hidden="true"
            className={`h-[2px] w-6 ${
              dark ? "bg-[var(--mustard)]" : "bg-[var(--vermilion)]"
            }`}
          />
        )}
      </div>

      <SplitHeading
        text={title}
        className={`mt-2.5 font-display tracking-[0.01em] ${sizeClass} ${
          dark ? "text-[var(--cream)]" : "text-[var(--charcoal)]"
        }`}
      />

      {sub && (
        <p
          className={`mt-3 text-base font-medium leading-relaxed sm:text-[17px] ${
            centered ? "mx-auto max-w-xl" : "max-w-2xl"
          } ${dark ? "text-[var(--cream)]/90" : "text-[var(--ink-muted)]"}`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}
