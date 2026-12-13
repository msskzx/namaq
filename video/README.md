# Scene videos

`render.mjs` films the an-Nur 24:40 sea scene («مشاهد») into a 1080×1920 MP4 at `video/out/an-nur-24-40.mp4`. The `out/` folder is gitignored, so the file stays on the machine that rendered it.

```bash
cd video
npm install
npm run render                  # builds the app for the web (about a minute), then films the scene
npm run render -- --reuse       # films the build already in mobile/dist-video
npm run render -- --no-outro    # leaves out the closing frame with the logo, «نمق» and the slogan
npm run render -- --half        # draws the sea at half detail, as phones do, about five times faster without a graphics card
npm run render -- --seconds 5 --out test.mp4   # a short test clip, no closing frame
npm run render -- --encode-only # makes the MP4 again from the last filming's frames and sound levels (video/.work/)
```

The video draws the sea at full detail unless `--half` is given. A cloud container has no graphics card, so there a full-detail frame takes about 2.6 s (close to 3 hours for the whole scene) and a half-detail frame about 0.5 s (about 35 minutes). On Linux the script asks Chromium for its software GPU (SwiftShader), since cloud containers have no graphics card. On a Mac it asks for Metal (headless Chromium would otherwise pick SwiftShader there too), and a full-detail frame takes about 0.07 s, about 5 minutes for the whole scene on an M1. Playwright needs its browser once (`npx playwright install chromium`); in a cloud container, point it at the one already installed with `CHROMIUM=/opt/pw-browsers/chromium`.

## How it films

The video is the app's own scene, not a copy of it. The script exports the app for the web and opens `/scene?id=24:40&film=1`. With `film=1`, `DarkSea` hides the back, sound and share buttons, the page dots and «استمع», draws the sea at full detail, and reports the wind and wave sound level instead of playing it.

Playwright's fake clock stops the page's time. For each frame the script scrolls the pages to where the timeline says, moves the clock by one frame (1/30 s) and takes a JPEG screenshot at 405×720 points with a scale of 2.667, which gives 1080×1920 pixels. The scene's animations (the darkness parts, the closing ayah's fade, clouds and waves) run on that clock, so each frame matches what a phone shows at that moment, however slowly the browser draws it.

The timeline is quick, as social videos are (owner, 2026-12-13: viewers pause to read). It holds each page 0.8 s plus one second per 30 letters, between 2.2 and 5.5 s, adds 4.6 s on the darkness page for its four parts to appear, holds the closing ayah 4.5 s and each of the two meaning pages at the end 1.2 s (owner: viewers pause there to read), and glides 0.8 s between pages: about 50 seconds in all. A change to the scene's text in `shared/quran/scenes/darkSea.ts` changes the timing on the next render.

## Sound

The video carries only the scene's wind and wave sound (`mobile/assets/sea-ambience.wav`), at the level the app plays it on each page, rising and falling at the app's rates (`useAmbience`). There is no recitation: the recordings the app streams are not licensed for sharing, and the owner will record the ayah himself.

ffmpeg encodes H.264 at about 14 Mbps with light grain, so the dark sky does not band, and AAC sound at 192 kbps.
