export type Mood = "tokyo-neon" | "berghain" | "vaporwave" | "ocean" | "y2k-rave";

export type MoodPalette = {
  name: string;
  description: string;
  colorA: [number, number, number];
  colorB: [number, number, number];
  colorAccent: [number, number, number];
  pattern: 0 | 1 | 2 | 3 | 4;
  motionSpeed: number;
  clipQuery: string;
};

export const MOODS: Record<Mood, MoodPalette> = {
  "tokyo-neon": {
    name: "tokyo neon",
    description: "magenta rain, glass towers, alley steam",
    colorA: [1.0, 0.12, 0.55],
    colorB: [0.05, 0.85, 1.0],
    colorAccent: [1.0, 0.95, 0.4],
    pattern: 0,
    motionSpeed: 0.9,
    clipQuery: "neon city",
  },
  berghain: {
    name: "berghain",
    description: "concrete, strobe, slow industrial pulse",
    colorA: [0.06, 0.06, 0.07],
    colorB: [0.45, 0.45, 0.5],
    colorAccent: [1.0, 1.0, 1.0],
    pattern: 1,
    motionSpeed: 0.55,
    clipQuery: "industrial techno",
  },
  vaporwave: {
    name: "vaporwave mall",
    description: "pink sun, grid horizon, mall plants",
    colorA: [0.95, 0.4, 0.85],
    colorB: [0.3, 0.9, 0.95],
    colorAccent: [1.0, 0.85, 0.95],
    pattern: 2,
    motionSpeed: 0.4,
    clipQuery: "vaporwave aesthetic",
  },
  ocean: {
    name: "ocean cover",
    description: "deep blue gradient, soft caustics, Frank Ocean energy",
    colorA: [0.02, 0.08, 0.25],
    colorB: [0.15, 0.55, 0.95],
    colorAccent: [0.95, 0.85, 0.45],
    pattern: 3,
    motionSpeed: 0.35,
    clipQuery: "ocean waves slow motion",
  },
  "y2k-rave": {
    name: "y2k rave",
    description: "chrome bubbles, lens flare, late-90s euphoria",
    colorA: [0.95, 0.7, 1.0],
    colorB: [0.2, 1.0, 0.8],
    colorAccent: [1.0, 1.0, 0.4],
    pattern: 4,
    motionSpeed: 1.1,
    clipQuery: "y2k rave",
  },
};

const GENRE_MAP: Array<[RegExp, Mood]> = [
  [/techno|house|industrial|minimal/i, "berghain"],
  [/r&b|soul|alternative|indie|ambient|chill/i, "ocean"],
  [/synth.?pop|vapor|city.?pop|new wave/i, "vaporwave"],
  [/dance|edm|trance|electro/i, "y2k-rave"],
  [/hip.?hop|rap|trap|pop|k-?pop/i, "tokyo-neon"],
];

export function moodFor(genres: string[] | undefined): Mood {
  if (!genres || genres.length === 0) return "tokyo-neon";
  for (const g of genres) {
    for (const [pattern, mood] of GENRE_MAP) {
      if (pattern.test(g)) return mood;
    }
  }
  return "tokyo-neon";
}

export function moodClipQuery(mood: Mood, song?: { artist?: string }): string {
  const base = MOODS[mood].clipQuery;
  if (song?.artist) {
    return `${base} ${song.artist}`.slice(0, 60);
  }
  return base;
}
