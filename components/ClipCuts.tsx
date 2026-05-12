"use client";

import { useEffect, useRef, useState } from "react";

export type Clip = { id: string; url: string; width: number; height: number };

type Props = {
  query: string;
  cutEveryMs: number;
};

export default function ClipCuts({ query, cutEveryMs }: Props) {
  const [clips, setClips] = useState<Clip[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const idxRef = useRef(0);
  const queryRef = useRef(query);

  useEffect(() => {
    queryRef.current = query;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/clips?q=${encodeURIComponent(query)}&limit=24`);
        const data = (await res.json()) as { clips?: Clip[] };
        if (cancelled) return;
        if (data.clips && data.clips.length) {
          for (let i = data.clips.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [data.clips[i], data.clips[j]] = [data.clips[j], data.clips[i]];
          }
          setClips(data.clips);
          idxRef.current = 0;
          setActiveIdx(0);
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [query]);

  useEffect(() => {
    if (clips.length === 0) return;
    const id = setInterval(() => {
      idxRef.current = (idxRef.current + 1) % clips.length;
      setActiveIdx(idxRef.current);
    }, Math.max(700, cutEveryMs));
    return () => clearInterval(id);
  }, [clips, cutEveryMs]);

  if (clips.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none mix-blend-lighten">
      {clips.map((c, i) => (
        <video
          key={c.id}
          src={c.url}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
          style={{ opacity: i === activeIdx ? 0.72 : 0 }}
        />
      ))}
    </div>
  );
}
