# NIKKEN brand film

The 60-second brand film "A cup of water" (一杯水) and its cut-downs, edited in code with [Remotion](https://www.remotion.dev).
The plan, script and budget are in the planning doc ("NIKKEN 品牌大片策划").

The film mixes three kinds of shots:

| Kind | Shots | Where it comes from |
|---|---|---|
| AI footage | 1–8, 11 | Made with an AI video tool (Kling, Veo, Sora or Runway) from the prompts in `src/shots.ts`, saved as `public/clips/shot-NN.mp4` |
| Product shots | 9, 10 | Built here from the real 4K product photos in `public/img/` |
| End card | 12 | Built here: logo, line, website, app |

Until a clip exists, its shot shows a placeholder card with the shot number and what goes there, so the edit always
runs at its full 60 seconds.

## Run

```bash
cd film
npm install
npm run studio          # preview in the browser, scrub the timeline
npm run render:hero     # out/nikken-hero-60s.mp4 at 1920×1080
npm run render:all      # every video; add -- --scale=2 for 4K
npm run check           # type-check
```

## Add an AI clip

1. Generate the shot from its `prompt` in `src/shots.ts` (16:9, at least as long as the shot's `seconds`).
2. Save it as `public/clips/shot-NN.mp4` (two digits: `shot-03.mp4`). It is trimmed to the shot's length and
   muted; the film's own music and sound replace it.
3. Render again. Nothing else changes.

Music goes in `public/audio/music.mp3`, the voice-over in `public/audio/vo-zh.mp3`, `vo-en.mp3`, `vo-ms.mp3`
(it starts 1.5 s into shot 11). Only use music and voices we hold the rights to.

## Rules

- Every word on screen lives in `src/copy.ts`, in Chinese, English and Malay. Product claims ("Japanese standard")
  stay as they are until NIKKEN confirms them in writing.
- AI shots that show the cup of water (3, 5, 11) carry the small "AI-generated imagery, for illustration" note.
  The film must not present an AI picture as a real test of the parts.
- No other brand's parts, logos or number plates. Prompts ask for "no text, no logos"; check every clip anyway.
- Sizes are written for 1920 wide and scale with the frame (`u = width / 1920`), so 9:16 and 1:1 cuts and 4K renders
  reuse the same scenes.
- `out/` is not committed. Large clips: keep each under 50 MB, or keep them out of git and share the folder.
