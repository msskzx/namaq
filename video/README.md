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

The timeline is short, as social videos are (owner, 2026-12-13: under 30 seconds; viewers pause to read). A page holds only as long as its own animation runs: 6.75 s on the darkness page for its four parts and al-Sa'di's name to fade in, 4.65 s on the closing ayah for its fade, 2 s on the opening page with the whole ayah, and 1.2 s on every other page. Pages glide 0.7 s, and the sea changes from one shot to the next during that glide. The closing logo frame fades in for 0.6 s and holds 1.2 s. About 29.9 seconds in all.

## Sound

The video carries only the scene's wind and wave sound (`mobile/assets/sea-ambience.wav`), at the level the app plays it on each page, rising and falling at the app's rates (`useAmbience`). There is no recitation: the recordings the app streams are not licensed for sharing, and the owner will record the ayah himself.

ffmpeg encodes H.264 at about 14 Mbps in limited-range BT.709 (the screenshots are full-range JPEG, which some apps play with shifted dark tones), with light grain so the dark sky does not band, and AAC sound at 192 kbps.

## The Rahman galaxy loop

`galaxy-loop.mjs` films page 2 of the «الرحمن» scene (the mercy hadith, the hundred dots and the galaxy) into a silent 15-second loop at `video/out/rahman-galaxy-loop.mp4`, 1080×1920 at 30 fps.

```bash
cd video
node galaxy-loop.mjs              # builds the app for the web, then films
node galaxy-loop.mjs --reuse      # films the build already in mobile/dist-video
node galaxy-loop.mjs --seconds 5 --out test.mp4
```

The page is a screenshot of the app with the galaxy hidden. Each frame of the galaxy is drawn at its exact time with the app's own shader (`galaxyShader.ts`), the uniforms from `galaxyLook.ts` and the bulge orbits from `shared/scenes/galaxy.ts`, on the app's CanvasKit in Chromium, then laid over the page. The time is never rounded: frame `i` is at `i / 30` s, times the app's `TIME_SCALE`. The script films one second more than the loop and fades that last second into the first, so the end meets the start.

## Story and ayat videos

`stories/` films hadith stories and ayat, drawn for social media only. See [its README](stories/README.md).

## The Umar scene

`umar.mjs` films the Umar ibn al-Khattab scene (`/scene?id=umar&film=1`) into a 1080×1920 MP4 at `video/out/umar-scene.mp4`, with the owner's recording as its sound.

```bash
cd video
node umar.mjs                          # builds the app for the web, then films
node umar.mjs --reuse --out umar-scene-v2.mp4
node umar.mjs --voice <file>           # the recording; by default ~/Library/Mobile Documents/com~apple~CloudDocs/نمق/تسجيلات/عمر بن الخطاب - نسبه.m4a
node umar.mjs --encode-only            # makes the MP4 again from the last filming's frames
```

In film mode the scene runs on its own clock, from the first animation frame, at the recording's time. The script holds every animation frame until it asks for one, so the clock starts with the first filmed frame, and it hides the app's opening screen. The sound is the recording as it was spoken, from `RECORDING_START` (`shared/scenes/umar.ts`), padded with silence under the closing logo frame. `--stills 5,8,12` saves only those moments to `video/out/stills/`, and `--base http://localhost:8081` films the app Metro is serving instead of a fresh web build. `--grid` draws the scene's layout grid over every frame (the app shows it at `/scene?id=umar&grid=1`).

## The moving logo

`logo/` draws the logo as a sea: blue waves rise over the frame, a breaker curls, the nib drops in behind it, and the water closes so that only the logo is left, with «نمّق» and the slogan. It is 5.5 seconds, with synthesised water sound, for the end of any video.

```bash
cd video/logo
node film.mjs tall             # 1080×1920, video/out/logo-sea-tall.mp4; also square (1080×1080) and wide (1920×1080)
node film.mjs tall clear       # a ProRes 4444 .mov that starts see-through, to lay over the last seconds of a video
node film.mjs tall --social    # 2 seconds, for videos shared on social media; works with clear too
node film.mjs tall --short     # 3 seconds, for other videos
node film.mjs tall stills 1,2  # only those seconds, as PNGs in video/.work/logo/
```

The first wave needs about 0.7 seconds to cover the picture under the clear version (0.3 in the short cut, 0.2 in the social one). `drawLogoSea(ctx, { width, height, t, font, clear })` in `sea.ts` draws any moment on a canvas, so another film can draw it itself. The nib comes from the app's `nibMark.ts`. The growing wave in `geometry.ts` is the same curve as its `WAVE`, so a change to the logo's wave has to be made in both.
