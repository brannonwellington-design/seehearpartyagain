import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GiphyImage = { url?: string; mp4?: string; width?: string; height?: string };
type GiphyGif = {
  id: string;
  title?: string;
  images?: {
    original?: GiphyImage;
    looping?: { mp4?: string };
    fixed_height?: GiphyImage;
  };
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "party").slice(0, 80);
  const limit = Math.min(Number(searchParams.get("limit") ?? "24"), 50);

  const key = process.env.GIPHY_API_KEY;
  if (!key) {
    return NextResponse.json({ clips: [], error: "GIPHY_API_KEY missing" }, { status: 200 });
  }

  const url = new URL("https://api.giphy.com/v1/gifs/search");
  url.searchParams.set("api_key", key);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("rating", "pg-13");
  url.searchParams.set("bundle", "clips_grid_picker");

  let data: { data?: GiphyGif[] };
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    data = (await res.json()) as { data?: GiphyGif[] };
  } catch {
    return NextResponse.json({ clips: [], error: "giphy unreachable" }, { status: 502 });
  }

  const clips = (data.data ?? [])
    .map((g) => {
      const mp4 = g.images?.looping?.mp4 ?? g.images?.original?.mp4;
      if (!mp4) return null;
      return {
        id: g.id,
        url: mp4,
        width: Number(g.images?.original?.width ?? 480),
        height: Number(g.images?.original?.height ?? 270),
      };
    })
    .filter((c): c is { id: string; url: string; width: number; height: number } => c !== null);

  return NextResponse.json({ clips });
}
