"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { attachBpm, type BpmHandle } from "@/lib/audio/bpm";

import { startIdentifyLoop, type IdentifiedSong } from "@/lib/audio/identify";
import { startMicPipeline, type AudioPipeline } from "@/lib/audio/pipeline";
import { moodClipQuery, moodFor, type Mood } from "@/lib/visuals/moods";
import NowPlaying from "@/components/NowPlaying";
import ShaderBackground from "@/components/ShaderBackground";

const ButterchurnLayer = dynamic(() => import("@/components/ButterchurnLayer"), { ssr: false });
const ClipCuts = dynamic(() => import("@/components/ClipCuts"), { ssr: false });

const DEFAULT_BPM = 110;

export default function Visualizer() {
  const [pipeline, setPipeline] = useState<AudioPipeline | null>(null);
  const [mood, setMood] = useState<Mood>("tokyo-neon");
  const [song, setSong] = useState<IdentifiedSong | null>(null);
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  const [beatKey, setBeatKey] = useState(0);
  const beatPulse = useRef(0);
  const bpmHandleRef = useRef<BpmHandle | null>(null);
  const stopIdentifyRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pipe = await startMicPipeline();
        if (cancelled) {
          pipe.dispose();
          return;
        }
        setPipeline(pipe);

        bpmHandleRef.current = await attachBpm(pipe.ctx, pipe.source, (tempo) => {
          setBpm((prev) => prev * 0.6 + tempo * 0.4);
        });

        stopIdentifyRef.current = startIdentifyLoop(pipe.stream, (s) => {
          setSong(s);
          setMood(moodFor(s.genres));
        });
      } catch (err) {
        console.error("mic init failed", err);
      }
    })();

    return () => {
      cancelled = true;
      stopIdentifyRef.current?.();
      bpmHandleRef.current?.dispose();
      pipeline?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drive the beat clock from BPM so visuals pulse even when identification fails.
  useEffect(() => {
    const beatInterval = 60000 / Math.max(60, Math.min(180, bpm));
    const id = setInterval(() => {
      beatPulse.current = 1;
      setBeatKey((k) => (k + 1) % 1024);
    }, beatInterval);
    return () => clearInterval(id);
  }, [bpm]);

  // Butterchurn preset swap every 8 bars (~16 seconds at 120 BPM).
  const presetSwapKey = Math.floor(beatKey / 32);

  const cutEveryMs = useMemo(() => {
    const beatMs = 60000 / Math.max(60, Math.min(180, bpm));
    return beatMs * 4;
  }, [bpm]);

  const clipQuery = useMemo(() => moodClipQuery(mood, song ?? undefined), [mood, song]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "f" || e.key === "F") {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <ShaderBackground mood={mood} analyser={pipeline?.analyser ?? null} beatPulse={beatPulse} />
      {pipeline ? (
        <ButterchurnLayer
          ctx={pipeline.ctx}
          source={pipeline.source}
          intensity={0.42}
          beatKey={presetSwapKey}
        />
      ) : null}
      <ClipCuts query={clipQuery} cutEveryMs={cutEveryMs} />
      <NowPlaying song={song} />
      <div className="absolute right-5 top-4 font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
        {Math.round(bpm)} bpm &middot; {mood}
      </div>
    </div>
  );
}
