"use client";

import { useEffect, useRef } from "react";
import { iterate } from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";

const STARTS = [6, 7, 9, 12, 19, 27, 97];

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const paths = STARTS.map((start) => {
      const result = iterate(BigInt(start), { maxSteps: 400 });
      return result.steps.map((step) => Number(step.value));
    });
    const maxStep = Math.max(...paths.map((path) => path.length));
    const maxValue = Math.max(...paths.flat());
    let frame = 0;
    let raf = 0;

    const draw = (progress: number) => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, rect.width, rect.height);

      paths.forEach((path, pathIndex) => {
        context.beginPath();
        const visible = Math.max(2, Math.floor(path.length * progress));
        for (let index = 0; index < visible; index += 1) {
          const value = path[index] ?? 1;
          const x = (index / Math.max(1, maxStep - 1)) * rect.width;
          const y = rect.height - (Math.log(value) / Math.log(maxValue)) * (rect.height * 0.82) - 24;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = pathIndex === 5 ? "rgba(229,9,20,0.95)" : "rgba(244,244,245,0.28)";
        context.lineWidth = pathIndex === 5 ? 2.2 : 1.2;
        context.stroke();
      });
    };

    draw(motionAllowed ? 0.35 : 1);
    if (!motionAllowed) return;

    const tick = () => {
      frame += 1;
      const progress = 0.2 + ((frame % 360) / 360) * 0.8;
      draw(progress);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [motionAllowed]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
