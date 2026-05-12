# see hear party again

The spiritual successor to [seehearparty.com](http://www.seehearparty.com/) — an
auto-VJ that listens to whatever music is playing in the room and paints the
walls in time with it. v1 is "mic mode": open the site, press the button, point
your laptop or phone at the speakers, cast to a TV.

## What v1 does

- **Browser mic capture** — no Spotify auth, no upload, no DJ rig. Works with
  whatever audio source is in the air: Spotify, Apple Music, vinyl, a DJ, your
  friend's phone, ambient bar music.
- **In-browser beat / BPM detection** via
  [`realtime-bpm-analyzer`](https://www.realtime-bpm-analyzer.com/) — drives the
  cut rhythm of clips and the beat-pulse on shaders.
- **Song identification** via [AudD](https://audd.io/) — every ~22 seconds a
  5-second mic chunk is sent through a server-side proxy that holds the API key.
  When a song is identified, the visuals shift to match its mood and the Now
  Playing card appears.
- **Curated cinematic moods** — five aesthetic preset palettes (tokyo neon,
  berghain, vaporwave mall, ocean cover, y2k rave). Each is a parameterised
  GLSL fragment shader that reacts to the live audio analyser.
- **Butterchurn (Milkdrop) layer** screen-blended on top — the classic Winamp
  energy, preset swapping every ~8 bars.
- **Beat-synced clip cuts** — short MP4 loops from Giphy, cut on each bar based
  on the detected BPM, content tagged by the active mood and the identified
  artist.
- **Now Playing card** — bottom-left, animates in for 7 seconds whenever a new
  song is recognised, with album artwork.
- **Press `F`** to toggle fullscreen for casting to a TV.

## What's parked for v2

- Connected Spotify / Apple Music mode (Web Playback SDK for exact-timestamp sync)
- AI keyframe generation (Latent Consistency Models / SDXL Turbo)
- Pre-baked "aesthetic packs" library (Veo / Runway pre-generated loops)
- Co-VJ phone remote with shareable room URL + QR code
- Cyanite mood metadata (replacing Spotify's deprecated audio-features)
- 4-tag input box (homage to the original SHP UX)

## Run it locally

```bash
# Node 18.18+ recommended
npm install
cp .env.example .env.local
# add your AudD + Giphy keys to .env.local
npm run dev
```

Open http://localhost:3000 and hit **start listening**.

### API keys you'll need

| Service | Why | Where | Cost |
| --- | --- | --- | --- |
| **AudD** | Fingerprints the music in the room to identify songs | https://audd.io | 300 free, then ~$5 / 1,000 requests |
| **Giphy** | Source of beat-synced video clips. We use Giphy for v1 because the API is the most stable; [KLIPY](https://klipy.com) (Tenor's modern successor) is the planned swap-in. | https://developers.giphy.com | Free tier covers party use |

Both keys live only on the server (Next.js route handlers in
`app/api/identify/route.ts` and `app/api/clips/route.ts`) — they are never
exposed to the browser.

## Architecture

```
microphone
    │
    ▼
MediaStream ─┬─► MediaStreamSource ─► AnalyserNode  ──► ShaderBackground (Three.js)
             │                       │
             │                       └─► ButterchurnLayer (WebGL Milkdrop)
             │
             ├─► realtime-bpm-analyzer (AudioWorklet) ──► BPM ──► beat clock
             │
             └─► MediaRecorder (5s chunks every 22s)
                                                ▼
                                  /api/identify ─► AudD ─► song metadata
                                                              │
                                                              ▼
                                                       mood resolver ─► shader preset
                                                                      └► /api/clips (Giphy)
```

## What we know works

This is a v1 prototype, written without browser testing. The build compiles
cleanly. Things you'll want to verify locally:

- Microphone permission flow on your OS / browser
- AudD round-trip with a real key
- Giphy round-trip with a real key
- Butterchurn rendering — it occasionally has compatibility issues with newer
  browsers; if it errors, the shader + clip layers still carry the experience
- Cast-to-TV via Chromecast / AirPlay

## Branch

All v1 development is on `claude/new-assignment-VG9l6`. Nothing has been
pushed; nothing has been merged.

## Credits

Endlessly indebted to **Peter Javidpour** and the original 2014 See Hear Party.
This project tries to carry the spirit forward, not replace it.
