# «Көркем шығарманы талдау» — 30-second animated ad (Instagram Reels)

A Remotion + React + TypeScript project for a 30-second animated ad for the book
«Көркем шығарманы талдау. Мұғалімге арналған әдістемелік құрал» (Құрастырған: Бекжанова Сара).

**Rendered video:** `out/korkem-talday-promo.mp4`. It is 1080 × 1920 (9:16), 30 fps, 900 frames (30 s), H.264 High yuv420p with faststart, AAC-LC 192 kbps 48 kHz stereo, loudness −14 LUFS (the Instagram/Reels target).

`npm run render` renders `out/render.mp4` with Remotion, then `scripts/finalize.sh` converts it to the most compatible format (standard yuv420p video, so phones and Instagram accept it) and normalises the sound to −14 LUFS / −1 dBTP in two passes.

> ⚠️ **The voices are temporary.** They are a robotic *guide track* from the offline `espeak-ng`
> Kazakh voice, because no natural Kazakh TTS service was available or configured. Replace them
> before publishing. See [Audio](#audio-voices-music-sfx).

## Install and render

```bash
cd video
npm install
npm run studio          # preview and scrub in the browser (Remotion Studio)
npm run render          # → out/korkem-talday-promo.mp4 (renders, then scripts/finalize.sh)
npm run still -- --frame=880   # one frame as PNG
npm run typecheck
```

Remotion downloads its own headless Chrome on the first render. On a machine without internet
access, point it to a local Chrome / chrome-headless-shell:

```bash
REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render
```

Requirements: Node 18+. Python 3 + numpy + ffmpeg are needed only to rebuild audio (`npm run audio`), and `espeak-ng` only for the guide voices.

## Structure

```
video/
  src/
    index.ts  Root.tsx  Video.tsx    composition «BookPromo», scene sequences, all audio cues
    theme.ts                         palette, fonts, scene timings (SCENES)
    config.ts                        COVER_IMAGE + mix levels  ← edit here
    components/
      TalkingBook.tsx                character A: open book with eyes, brows, 3-viseme mouth, arms, page flip
      TalkingPencil.tsx              character B: yellow pencil, arms + legs, squash & stretch
      Reader.tsx                     character C: young reader with glasses (wonder, "aha" bulb)
      Face.tsx                       shared eyes / brows / mouth / arms (identical rig for all)
      AnimatedText.tsx               kinetic type: pop, drop, rise, typewriter, slideL/R, stretch
      Background.tsx                 morphing blobs + floating geometric shapes
      Subtitles.tsx                  Kazakh subtitles with speaker chip + current-word highlight
      Transition.tsx                 geometric stripe wipe between scenes
      BookCover.tsx                  real cover image (or labelled placeholder)
      Props.tsx                      question marks, heart, magnifier, thought bubble, fragments
    scenes/Scene1.tsx … Scene6.tsx
    data/dialogue.json               ALL spoken lines: text, speaker, start frame, slot length
    data/lipsync.json                generated: per-frame mouth openness + word timings
    lib/anim.ts  lib/lipsync.ts
  scripts/make_audio.py              builds voices, music, SFX, lipsync.json
  public/audio/{voice,music,sfx}/    WAV assets
  public/fonts/                      Unbounded + Montserrat (SIL OFL 1.1), Kazakh Cyrillic covered
  public/images/                     covers: guide + three workbooks
```

The spec's `/assets/audio` and `/assets/images` live in `public/` because Remotion serves static files from there (`staticFile()`).

## Timeline

| Time | Frames | Scene | Content |
|---|---|---|---|
| 0:00–0:05 | 0–150 | 1 | Desk. The book falls onto it asleep, wakes up and blinks. The pencil jumps in and says «Шығарманы оқып шықтың ба? Ендеше, түсіндің бе?». «ОҚЫДЫҢ БА?» pops in. |
| 0:05–0:10 | 150–300 | 2 | The pencil hops around the book (passing in front of and behind it). Question marks appear. The book says «Кейіпкер неге бұлай әрекет етті? Оның ішкі қайшылығы неде?» with eyebrow animation. |
| 0:10–0:16 | 300–480 | 3 | Pages flip, light bursts out, and a literary world rises: a character silhouette, a magnifying glass revealing a heart, a thought bubble, word fragments, a heart, the moon, a road and birds. The camera pulls back and pushes in. The reader watches in wonder. Narrator: «Көркем шығарманы түсіну үшін оқиғадан тереңірек үңілу керек». |
| 0:16–0:23 | 480–690 | 4 | Four concept cards, each with its own motion, icon and circle wipe: МІНЕЗ БЕН МОТИВ (drop) · ІШКІ ҚАЙШЫЛЫҚ (halves collide) · МӘТІНДІК ДӘЛЕЛ (typewriter + highlighter) · ДАМУ ДИНАМИКАСЫ (rise + growing chart). |
| 0:23–0:27 | 690–810 | 5 | Book and pencil together. The pencil says «Енді сен де шығарманы зерттеушіше талдай аласың!» while the book waves. Celebration jump and confetti. |
| 0:27–0:30 | 810–900 | 6 | The guide's cover swings in (3D, with a shine) while the three workbooks (2–4, 5–7, 8–10) fan out behind it. Then the title, subtitle, author and the tagline «ОҚЫ. ОЙЛАН. ТАЛДА.». |

## Lip sync

- **3+ mouth shapes**: closed (smile line), partially open, fully open (with teeth and tongue), plus a round "O" for surprise.
- **Audio-driven**: `scripts/make_audio.py` measures each voice file's loudness per video frame and writes `src/data/lipsync.json`. The mouth shape is chosen from that level, so it follows the actual audio, pauses included.
- **Fallback**: if a line has no audio analysis, the mouth falls back to a syllable-based cycle (one open/close per Kazakh vowel) over the line's slot.
- Subtitle word highlighting uses word timings estimated across the voiced span, in proportion to word length.
- Blinking is natural and randomised (with occasional double blinks). Eyes, brows and expressions are keyed per scene.

## Audio (voices, music, SFX)

All audio is generated by `npm run audio` (`scripts/make_audio.py`):

| Asset | Source | Status |
|---|---|---|
| `public/audio/voice/*.wav` | `espeak-ng`, Kazakh voice (`kk`). Each line is sped up just enough to fit its slot, then EQ, compression, small room and −16 LUFS. | **Guide track only.** Robotic; replace. |
| `public/audio/music/music.wav` | Synthesised in the script: 120 BPM, F major, I–V–vi–IV. Sparse intro, fuller in scene 4, "ta-da" chord at 27 s. | Original, no third-party rights. |
| `public/audio/sfx/*.wav` | Synthesised: `page`, `bounce`, `pop`, `whoosh`, `magic`, `shimmer`. | Original. |

The music is ducked automatically under every spoken line (`MIX` in `src/config.ts`). In the
render, sections with speech measure about −19 dB mean and music-only sections about −27 dB.

### Replacing the voices (recommended workflow)

1. Record or generate natural Kazakh voices. Options: a voice actor, or a TTS service that supports Kazakh, e.g. ISSAI KazakhTTS / Piper `kk_KZ` voices, Yandex SpeechKit or Azure (`kk-KZ`). One file per line, named exactly:
   - `s1_pencil.wav` — Pencil: energetic, playful, friendly
   - `s2_book.wav` — Book: warm, intelligent, calm
   - `s3_narrator.wav` — Narrator: clear, professional, confident
   - `s5_pencil.wav` — Pencil
2. Keep each file shorter than its slot (`maxFrames / 30` s in `src/data/dialogue.json`: 2.9 s, 4.1 s, 5.0 s and 3.5 s). Trim silence at both ends. Any sample rate works.
3. Copy them into `public/audio/voice/`, replacing the guide files.
4. Run `python3 scripts/make_audio.py --analyze-only`. This rebuilds `lipsync.json` from *your* audio (mouths and subtitle timing follow it) and warns if a line is longer than its slot.
5. Run `npm run render`.

To change a line's wording or timing, edit `src/data/dialogue.json` (subtitles update
automatically), then re-record, or run `npm run audio` for a new guide track.

## Book covers

The final scene shows the real covers, taken from the author's mockup photos:

| File | Source | Book |
|---|---|---|
| `public/images/cover.jpg` | Instagram 1×1 mockup (fan of four books, the purple cover on top) | «Көркем шығарманы талдау» — Әдістеме, мұғалімге арналған |
| `public/images/workbook-2-4.jpg` | mockup "2–4" (closed book on the right) | Кішкентай оқырман дәптері |
| `public/images/workbook-5-7.jpg` | mockup "5–7" | Әдеби зерттеуші дәптері |
| `public/images/workbook-8-10.jpg` | mockup "8–10" | Сыни оқу дәптері |

The mockups show the books at an angle, so each cover was flattened with a perspective
correction on its four corners (OpenCV `getPerspectiveTransform`) and trimmed of wood and page edges.
The content, title and colours of the covers were not changed. For a sharper result, export the
covers as flat images from the original layout files, overwrite these four JPGs (portrait,
about 1 : 1.42) and re-render.

`src/config.ts`: `COVER_IMAGE` sets the guide cover (set it to `null` for the labelled placeholder),
and `WORKBOOKS` sets the fan of workbooks behind it (use `[]` to hide the fan).

## Verification done on this render

- `ffprobe`: H.264 High, 1080×1920, 30/1 fps, 900 video frames, 30.0 s, AAC 48 kHz stereo.
- Frames were checked visually across all scenes: Kazakh letters (ә ғ қ ң ө ұ ү і) render in both fonts, subtitles stay within 50 px side margins and above the bottom 400 px Reels UI zone, nothing clips, and no text overlaps.
- `tsc --noEmit` passes. All referenced audio and font files exist.

## Licences

Fonts: Unbounded and Montserrat, SIL Open Font License 1.1 (`public/fonts/OFL-*.txt`).
Characters, illustrations, music and sound effects were made for this project.
