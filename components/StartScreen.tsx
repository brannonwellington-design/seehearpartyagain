"use client";

type Props = {
  onStart: () => void;
  status?: string;
  error?: string | null;
};

export default function StartScreen({ onStart, status, error }: Props) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-10 bg-black text-center">
      <div className="space-y-3">
        <div className="text-xs uppercase tracking-[0.4em] text-white/45">see hear party again</div>
        <h1 className="font-display text-5xl font-semibold sm:text-7xl">
          listen to the room.
        </h1>
        <p className="max-w-xl text-sm text-white/55 sm:text-base">
          A spiritual successor to seehearparty.com. Point your phone or laptop at whatever
          is playing &mdash; Spotify, vinyl, the DJ, a Bluetooth speaker &mdash; and the
          visuals follow the music.
        </p>
      </div>

      <button
        onClick={onStart}
        className="group relative overflow-hidden rounded-full bg-white px-10 py-4 text-base font-semibold text-black transition hover:scale-[1.02] active:scale-[0.99]"
      >
        <span className="relative z-10">start listening</span>
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-fuchsia-400 via-cyan-300 to-amber-300 opacity-70 transition-transform duration-500 group-hover:translate-x-0" />
      </button>

      {status ? <div className="text-xs text-white/45">{status}</div> : null}
      {error ? <div className="text-xs text-red-400">{error}</div> : null}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-white/30">
        press F for fullscreen &middot; cast tab to TV for full effect
      </div>
    </div>
  );
}
