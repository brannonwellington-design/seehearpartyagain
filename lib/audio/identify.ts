export type IdentifiedSong = {
  title: string;
  artist: string;
  album: string | null;
  releaseDate: string | null;
  cover: string | null;
  genres: string[];
};

const CHUNK_MS = 5000;
const POLL_MS = 22000;

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c));
}

async function recordChunk(stream: MediaStream, ms: number): Promise<Blob | null> {
  const mimeType = pickMimeType();
  if (!mimeType) return null;
  return new Promise((resolve) => {
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, { mimeType });
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    recorder.onerror = () => resolve(null);
    recorder.start();
    setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, ms);
  });
}

export function startIdentifyLoop(
  stream: MediaStream,
  onMatch: (song: IdentifiedSong) => void,
  onMiss?: () => void,
): () => void {
  let cancelled = false;
  let lastKey = "";

  const tick = async () => {
    if (cancelled) return;
    const blob = await recordChunk(stream, CHUNK_MS);
    if (cancelled || !blob || blob.size < 1024) {
      schedule();
      return;
    }
    const form = new FormData();
    form.append("file", blob, "sample.webm");
    try {
      const res = await fetch("/api/identify", { method: "POST", body: form });
      const data = (await res.json()) as { song: IdentifiedSong | null };
      if (cancelled) return;
      if (data.song) {
        const key = `${data.song.artist} — ${data.song.title}`.toLowerCase();
        if (key !== lastKey) {
          lastKey = key;
          onMatch(data.song);
        }
      } else {
        onMiss?.();
      }
    } catch {
      onMiss?.();
    }
    schedule();
  };

  const schedule = () => {
    if (cancelled) return;
    setTimeout(tick, POLL_MS - CHUNK_MS);
  };

  tick();
  return () => {
    cancelled = true;
  };
}
