"use client";

import { useEffect, useState } from "react";
import type { IdentifiedSong } from "@/lib/audio/identify";

type Props = { song: IdentifiedSong | null };

export default function NowPlaying({ song }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!song) return;
    setVisible(true);
    const id = setTimeout(() => setVisible(false), 7000);
    return () => clearTimeout(id);
  }, [song]);

  if (!song) return null;

  return (
    <div
      className={`absolute bottom-6 left-6 flex items-center gap-4 rounded-2xl bg-black/55 px-4 py-3 backdrop-blur-md ring-1 ring-white/10 transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {song.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={song.cover}
          alt=""
          className="h-14 w-14 rounded-md object-cover"
        />
      ) : (
        <div className="h-14 w-14 rounded-md bg-white/10" />
      )}
      <div className="leading-tight">
        <div className="text-xs uppercase tracking-[0.18em] text-white/55">now playing</div>
        <div className="text-base font-semibold">{song.title}</div>
        <div className="text-sm text-white/70">{song.artist}</div>
      </div>
    </div>
  );
}
