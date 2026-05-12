"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { fragmentShader, vertexShader } from "@/lib/visuals/shaders";
import { MOODS, type Mood } from "@/lib/visuals/moods";

type Props = {
  mood: Mood;
  analyser?: AnalyserNode | null;
  beatPulse: React.MutableRefObject<number>;
};

export default function ShaderBackground({ mood, analyser, beatPulse }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uniformsRef = useRef<Record<string, THREE.IUniform> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const palette = MOODS[mood];
    const uniforms: Record<string, THREE.IUniform> = {
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uBeat: { value: 0 },
      uSpeed: { value: palette.motionSpeed },
      uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uColorA: { value: new THREE.Color(...palette.colorA) },
      uColorB: { value: new THREE.Color(...palette.colorB) },
      uAccent: { value: new THREE.Color(...palette.colorAccent) },
      uPattern: { value: palette.pattern },
    };
    uniformsRef.current = uniforms;

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const freqBuf = new Uint8Array(analyser ? analyser.frequencyBinCount : 0);
    const clock = new THREE.Clock();
    let frame = 0;

    const render = () => {
      const dt = clock.getDelta();
      uniforms.uTime.value += dt;

      let level = 0;
      if (analyser && freqBuf.length) {
        analyser.getByteFrequencyData(freqBuf);
        const cutoff = Math.min(freqBuf.length, 96);
        let sum = 0;
        for (let i = 0; i < cutoff; i++) sum += freqBuf[i];
        level = sum / (cutoff * 255);
      }
      uniforms.uLevel.value = uniforms.uLevel.value * 0.85 + level * 0.15;

      const beat = beatPulse.current;
      uniforms.uBeat.value = beat;
      beatPulse.current = Math.max(0, beat - dt * 2.4);

      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      uniforms.uRes.value.set(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [analyser, beatPulse]);

  useEffect(() => {
    const uniforms = uniformsRef.current;
    if (!uniforms) return;
    const palette = MOODS[mood];
    (uniforms.uColorA.value as THREE.Color).setRGB(...palette.colorA);
    (uniforms.uColorB.value as THREE.Color).setRGB(...palette.colorB);
    (uniforms.uAccent.value as THREE.Color).setRGB(...palette.colorAccent);
    uniforms.uPattern.value = palette.pattern;
    uniforms.uSpeed.value = palette.motionSpeed;
  }, [mood]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
