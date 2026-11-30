# The Dead Air Receiver — Station 40.4 FM

**A haunted radio mystery hidden inside a real HTTP 404 page.** Built for the [haX.baby 404 Hackathon](https://hax.baby/hack404), 29–30 November 2026.

**[Play Station 40.4 FM](https://euphonious-torte-2ce678.netlify.app/)** · **[Open a deliberately broken URL](https://euphonious-torte-2ce678.netlify.app/forcast)** · **[Submission details](SUBMISSION.md)**

> Lost visitors can always leave. The puzzles are optional; the error explanation, home link, back link, and directory of real pages remain available.

## Experience

A missing address becomes a transmission from Station 40.4 FM, a coastal radio station that never stopped listening. Visitors uncover what happened during its final storm by recovering three tapes, repairing signals, and breaking the last seal. The station responds to their actions, while the missing path can suggest a real destination.

The experience is **one scrolling page** with:

1. A cinematic abandoned control room with broken, animated CRT monitors, moving ghosts, a cursor flashlight, and optional footsteps/ghost sounds.
2. **Dead Frequency:** find a signal and match its pulse pattern to recover Tape 01.
3. **Storm Log:** reconstruct the operator's chronology to recover Tape 02.
4. **Last Relay:** restore a path home to recover Tape 03.
5. **Crooked Aerial:** an optional tower-stacking challenge and bonus recording.
6. **Ghost Breaker:** return a ghost head with a lava paddle to destroy haunted blocks, reveal a hidden message, and break the final seal. Includes an untimed alternative.
7. **Final Transmission:** after the three tapes and the last seal, the operator's explanation is revealed. Real destination links are always accessible without completing the story.

## Technology

- Static **HTML, CSS, and vanilla JavaScript**; no frontend framework, build step, trackers, or external fonts.
- Original local SVG/CSS/Canvas game elements; one optimized locally hosted AI-generated WebP for the cinematic opening.
- Browser-generated **Web Audio** footsteps and spectral calls; sound is **off by default** and can be muted.
- Responsive layout, keyboard-friendly puzzle controls, visible focus, live status messages, reduced-motion behavior, and a no-JavaScript directory.
- Netlify custom not-found response via root-level `404.html` (no catch-all 200 rewrite).

## Run locally

Node.js **18+** is used only for the zero-dependency local server.

~~~bash
node dev-server.mjs 4173
~~~

Open:

- Homepage: http://localhost:4173/
- Custom 404: http://localhost:4173/forcast
- Nested custom 404: http://localhost:4173/lost/unknown

In another terminal, run the built-in HTTP smoke checks:

~~~bash
node tests/smoke.mjs
~~~

Optional browser tests are in `tests/`. The Python scripts need **Playwright for Python** and a Linux Chromium executable at `/usr/bin/chromium` as currently configured. They are not required to serve or deploy the website.

## Deploy to Netlify

**Our website:** https://euphonious-torte-2ce678.netlify.app/

For a manual deploy, open the **existing** Netlify site → **Deploys**, then upload the extracted project folder containing `index.html`, `404.html`, `assets/`, and `netlify.toml` at its root. Do not upload a parent folder that nests these files one level deeper.

If Netlify is connected to this GitHub repository, inspect the latest deployment instead of accidentally creating a separate site. The existing `netlify.toml` publishes the repository root and has **no** wildcard redirect from `/*` to `/index.html`.

### Mandatory live HTTP 404 check

The organizer checks both **the rendered page and the document response status**. A 200 response showing a 404 design does not qualify.

~~~bash
curl -I https://euphonious-torte-2ce678.netlify.app/
curl -I https://euphonious-torte-2ce678.netlify.app/forcast
curl -I https://euphonious-torte-2ce678.netlify.app/lost/station-404
curl -I https://euphonious-torte-2ce678.netlify.app/forecast/
~~~

Expected document statuses, in order: **200, 404, 404, 200**. **Live HTTP 404 confirmed on 30 November 2026:** the team checked Microsoft Edge **DevTools → Network → Doc** and provided screenshots showing `/forcast` with document status **404**, and `/lost/station-404` with document status **404**. Both displayed the custom game. In the nested-route screenshot, the game's CSS, JS, SVGs and cinematic WebP were also shown loading with **200** responses. This is direct visual evidence of the two mandatory missing-route checks; homepage/real-route status, full device accessibility, and the final submitted deployment still require their own checks. Recheck if the site is redeployed.

Also open a broken URL in a *fresh tab without browser history* and verify that **Back to Earth** reaches `/`.

### Final judge checklist

- [ ] The published homepage and all real routes load.
- [x] A shallow and a nested missing route both display the haunted game with an actual document HTTP **404** (verified in Edge Network screenshots on 30 Nov 2026).
- [ ] Assets load with no console errors; test on desktop and a ~360px phone.
- [ ] Mouse, touch, keyboard, focus indicators, and the untimed Ghost Breaker alternative work.
- [ ] Sound does not autoplay; mute works; reduced-motion users are not forced to watch moving effects.
- [ ] The real-page directory and a working route home are visible without solving puzzles.
- [ ] Public repository, short project story, asset credits, and complete AI disclosure are submitted.

## Project files

~~~text
index.html                 Homepage (HTTP 200)
404.html                   Same single-scroll game for missing URLs (HTTP 404)
forecast/ tides/           Real content routes
about/ contact/            Real content routes
assets/game.css            Visuals and responsive styling
assets/game.js             Main puzzles, suggestions, and story
assets/ghost-breaker.js    Brick-breaker and untimed alternative
assets/antenna.js          Optional tower game
assets/progression.js      Tapes and station restoration
assets/atmosphere.js       Flashlight and opt-in generated audio
assets/roaming-ghosts.js   Decorative moving ghosts
assets/monitor-motion.js   Animated red CRTs and green oscilloscope
assets/*.svg               Local original decorative artwork
assets/cinematic-control-room.webp   AI-generated entrance artwork
netlify.toml               Static-site Netlify configuration
dev-server.mjs             Local HTTP server
tests/                     Local regression and browser test scripts
SUBMISSION.md              Short story, disclosures, and submission checklist
~~~

## Credits and AI disclosure

The team directed the creative concept, radio theme, ghost-head/lava-paddle idea, gameplay changes, and final design choices. **ChatGPT (OpenAI)** assisted with brainstorming, code and UI development, gameplay logic, accessibility review, testing, and documentation. **OpenAI image generation** created the cinematic control-room illustration, optimized and included locally as a WebP. Other game art uses original CSS/SVG/Canvas; sounds are synthesized in the browser. General brick-breaker and stacking mechanics were inspiration only: no third-party game code, images, or audio were imported.

The team should check this statement against **all** tools and external assets actually used before submission; add anything omitted. See [SUBMISSION.md](SUBMISSION.md) for copy-ready text.

**Hackathon rule:** submitted code/design must be produced in the official build window (29 November 2026, 17:17 IST → 30 November 2026, 17:17 IST). Verify this against the team's actual work and commit history. The repository documentation does not certify compliance on its own.
