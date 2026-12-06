"use client";

import {
  Children,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function SplitHeading({
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
  stagger = 0.024,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const lines = text.split("\n");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = el.querySelectorAll(".split-char");
    if (prefersReducedMotion()) {
      gsap.set(chars, { yPercent: 0, rotate: 0, opacity: 1 });
      return;
    }

    const play = () => {
      gsap.to(chars, {
        yPercent: 0,
        rotate: 0,
        duration: 1,
        ease: "expo.out",
        stagger,
        delay,
        clearProps: "transform",
      });
    };

    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
      gsap.set(chars, { yPercent: 115, rotate: 8, opacity: 1 });
      play();
      return () => gsap.killTweensOf(chars);
    }

    gsap.set(chars, { yPercent: 115, rotate: 8, opacity: 1 });
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: play,
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(chars);
    };
  }, [text, delay, stagger]);

  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\n/g, " ")}>
      {lines.map((line, li) => {
        const words = line.split(" ");
        return (
          <span key={li} className="split-line" aria-hidden="true">
            {words.map((word, wi) => (
              <span key={wi} className="inline-block whitespace-nowrap">
                {Array.from(word).map((ch, ci) => (
                  <span key={ci} className="split-char">
                    {ch}
                  </span>
                ))}
                {wi < words.length - 1 ? (
                  <span className="split-char">&nbsp;</span>
                ) : null}
              </span>
            ))}
          </span>
        );
      })}
    </Tag>
  );
}

export function RevealBlock({
  children,
  className = "",
  variant = "up",
  delay = 0,
  stagger = 0.08,
  group = false,
}: {
  children: ReactNode;
  className?: string;
  variant?: "up" | "pop" | "left" | "right";
  delay?: number;
  stagger?: number;
  group?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = group ? Array.from(el.children) : [el];
    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1 });
      return;
    }

    const fromVars: gsap.TweenVars = { opacity: 0 };
    if (variant === "up") Object.assign(fromVars, { y: 64, rotate: 2 });
    if (variant === "pop") Object.assign(fromVars, { scale: 0.65, rotate: -6, y: 36 });
    if (variant === "left") Object.assign(fromVars, { x: -80, rotate: -2 });
    if (variant === "right") Object.assign(fromVars, { x: 80, rotate: 2 });

    const play = () => {
      gsap.to(targets, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
        duration: variant === "pop" ? 0.8 : 1.0,
        ease: variant === "pop" ? "back.out(1.2)" : "expo.out",
        stagger,
        delay,
        clearProps: "transform",
      });
    };

    gsap.set(targets, fromVars);
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
      play();
      return () => gsap.killTweensOf(targets);
    }

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: play,
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(targets);
    };
  }, [variant, delay, stagger, group]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function CountUp({
  value,
  suffix = "",
  className = "",
  duration = 1.9,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = (n: number) => `${Math.round(n).toLocaleString("en-US")}${suffix}`;

    if (prefersReducedMotion()) {
      el.textContent = fmt(value);
      return;
    }

    const state = { n: 0 };
    el.textContent = fmt(0);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: () => {
        gsap.to(state, {
          n: value,
          duration,
          ease: "power4.out",
          onUpdate: () => {
            el.textContent = fmt(state.n);
          },
        });
      },
    });

    return () => trigger.kill();
  }, [value, suffix, duration]);

  return (
    <span ref={ref} className={className}>
      {value.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function ParallaxWrap({
  children,
  speed = 0.25,
  className = "",
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      el,
      { yPercent: -50 * speed },
      {
        yPercent: 50 * speed,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function VelocityMarquee({
  children,
  speed = 28,
  reverse = false,
  className = "",
}: {
  children: ReactNode;
  speed?: number;
  reverse?: boolean;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;
    const anims = track.getAnimations();
    const trigger = ScrollTrigger.create({
      onUpdate: (self) => {
        const boost = Math.min(Math.abs(self.getVelocity()) / 400, 4);
        anims.forEach((a) => {
          a.playbackRate = 1 + boost;
        });
      },
    });
    return () => trigger.kill();
  }, []);

  const items = Children.toArray(children);

  return (
    <div className={`overflow-hidden ${className}`}>
      <div
        ref={trackRef}
        className={`marquee-track ${reverse ? "rev" : ""}`}
        style={{ "--marquee-speed": `${speed}s` } as CSSProperties}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            className="flex shrink-0 items-center"
            aria-hidden={dup === 1}
          >
            {items}
            {items}
          </div>
        ))}
      </div>
    </div>
  );
}
