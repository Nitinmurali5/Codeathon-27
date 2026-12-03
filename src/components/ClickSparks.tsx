"use client";

import { useEffect, useRef } from "react";
import { PALETTE } from "@/lib/storyState";

const SPARK_COLORS = [
  PALETTE.crimson,
  PALETTE.sun,
  PALETTE.teal,
  PALETTE.navy,
  PALETTE.ink,
];

interface Spark {
  x: number;
  y: number;
  angle: number;
  len: number;
  color: string;
  born: number;
  t: number;
}

export default function ClickSparks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const now = performance.now();
      sparks = sparks.filter((s) => {
        s.t = Math.min((now - s.born) / 320, 1);
        return s.t < 1;
      });

      for (const s of sparks) {
        const ease = 1 - Math.pow(1 - s.t, 3);
        const r = 8 + 26 * ease;
        const len = s.len * (1 - ease);
        const sx = s.x + Math.cos(s.angle) * r;
        const sy = s.y + Math.sin(s.angle) * r;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(s.angle) * len, sy + Math.sin(s.angle) * len);
        ctx.stroke();
      }

      if (sparks.length) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
      const now = performance.now();
      for (let i = 0; i < 8; i++) {
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          angle: (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
          len: 10 + Math.random() * 8,
          color,
          born: now,
          t: 0,
        });
      }
      if (!rafId) rafId = requestAnimationFrame(draw);
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] h-full w-full"
    />
  );
}
