"use client";

import { useEffect, useRef } from "react";

type Props = {
  ctx: AudioContext | null;
  source: AudioNode | null;
  intensity: number;
  beatKey: number;
};

export default function ButterchurnLayer({ ctx, source, intensity, beatKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vizRef = useRef<unknown>(null);
  const presetsRef = useRef<string[]>([]);

  useEffect(() => {
    if (!ctx || !source || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let frame = 0;
    let cancelled = false;

    (async () => {
      const butterchurnModule = await import("butterchurn");
      const presetsModule = await import("butterchurn-presets");
      if (cancelled) return;

      const butterchurn = butterchurnModule.default;
      const presets = presetsModule.default as Record<string, unknown>;

      const viz = butterchurn.createVisualizer(ctx, canvas, {
        width: window.innerWidth,
        height: window.innerHeight,
        pixelRatio: Math.min(window.devicePixelRatio, 1.25),
        textureRatio: 1,
      });
      vizRef.current = viz;

      const keys = Object.keys(presets);
      presetsRef.current = keys;
      const initial = keys[Math.floor(Math.random() * keys.length)];
      viz.loadPreset(presets[initial], 0);

      viz.connectAudio(source);

      const onResize = () => {
        viz.setRendererSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", onResize);

      const render = () => {
        viz.render();
        frame = requestAnimationFrame(render);
      };
      frame = requestAnimationFrame(render);

      return () => {
        window.removeEventListener("resize", onResize);
      };
    })().catch(() => {});

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      const viz = vizRef.current as
        | { disconnectAudio?: (n: AudioNode) => void }
        | null;
      try {
        viz?.disconnectAudio?.(source);
      } catch {}
      vizRef.current = null;
    };
  }, [ctx, source]);

  useEffect(() => {
    const viz = vizRef.current as { loadPreset?: (p: unknown, t: number) => void } | null;
    const keys = presetsRef.current;
    if (!viz || keys.length === 0) return;
    void beatKey;
    const next = keys[Math.floor(Math.random() * keys.length)];
    (async () => {
      const presetsModule = await import("butterchurn-presets");
      viz.loadPreset?.(presetsModule.default[next], 2.5);
    })().catch(() => {});
  }, [beatKey]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full mix-blend-screen pointer-events-none"
      style={{ opacity: Math.max(0.15, Math.min(0.65, intensity)) }}
    />
  );
}
