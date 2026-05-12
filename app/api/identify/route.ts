import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AudDApple = {
  artwork?: { url?: string };
  genreNames?: string[];
};

type AudDResult = {
  title?: string;
  artist?: string;
  album?: string;
  release_date?: string;
  apple_music?: AudDApple;
  spotify?: { album?: { images?: Array<{ url: string }> } };
};

type AudDResponse = {
  status: string;
  result: AudDResult | null;
};

function fillArtwork(url?: string) {
  if (!url) return null;
  return url.replace("{w}", "512").replace("{h}", "512");
}

export async function POST(req: Request) {
  const token = process.env.AUDD_API_TOKEN;
  if (!token) {
    return NextResponse.json(
      { song: null, error: "AUDD_API_TOKEN missing" },
      { status: 200 },
    );
  }

  const incoming = await req.formData();
  const file = incoming.get("file");
  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ song: null, error: "no file" }, { status: 400 });
  }

  const upstream = new FormData();
  upstream.append("file", file, "sample.webm");
  upstream.append("api_token", token);
  upstream.append("return", "apple_music,spotify");

  let payload: AudDResponse;
  try {
    const res = await fetch("https://api.audd.io/", { method: "POST", body: upstream });
    payload = (await res.json()) as AudDResponse;
  } catch {
    return NextResponse.json({ song: null, error: "audd unreachable" }, { status: 502 });
  }

  if (payload.status !== "success" || !payload.result) {
    return NextResponse.json({ song: null }, { status: 200 });
  }

  const r = payload.result;
  return NextResponse.json({
    song: {
      title: r.title ?? "Unknown",
      artist: r.artist ?? "Unknown",
      album: r.album ?? null,
      releaseDate: r.release_date ?? null,
      cover:
        fillArtwork(r.apple_music?.artwork?.url) ??
        r.spotify?.album?.images?.[0]?.url ??
        null,
      genres: r.apple_music?.genreNames ?? [],
    },
  });
}
