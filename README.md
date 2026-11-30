# Station 40.4 FM — The Dead Air Receiver (V17)

An original, single-scroll 404 horror-puzzle experience for the haX.baby 404 Hackathon. Artwork is locally served and original, including AI-generated entrance artwork disclosed below. No framework, analytics, external fonts or downloaded audio. Optional sounds are locally generated footsteps and occasional spectral “hoo” calls, **muted by default**.

## V17 — living CRT monitor patch (visual only)

The three red CRT screens now show animated rolling interference and very subtle synchronization jitter, while the small green oscilloscope displays an animated waveform. The original cinematic artwork, ghost face, roaming ghosts, controls, stories, puzzle logic, sound design and page routes are unchanged. This new code is isolated in `assets/monitor-motion.js` and an appended CSS section. Movement pauses when offscreen or in the background and becomes static with `prefers-reduced-motion`. No new audio or external requests.

## What's new in V16 — roaming ghosts only

- Added **three drifting original SVG ghost figures** to a non-interactive fixed overlay across the full website (home, custom 404, and all four real routes). On mobile the layer uses two smaller spirits. The ghosts travel through the viewport while the user scrolls, without intercepting clicks, keyboard navigation, or gameplay.
- Added **occasional soft “hoo” ghost calls** to the existing Web Audio atmosphere. They are generated locally in the browser with oscillators and filtered noise—no copyrighted audio files. Footsteps remain. Both sounds stay **off until a visitor explicitly clicks the existing Enable footsteps + ghosts button**; Mute immediately stops the engine.
- `prefers-reduced-motion` stops wandering animations and leaves only one faint stationary ghost. The page uses no extra network/CDN assets and the originals remain unchanged.
- All previous puzzles, cinema artwork, source structure, game logic, escape links, and HTTP 404 routing are preserved. Always recheck the live status and mobile controls after deployment.

## What's new in V15 — final graphics-only entrance polish

- Replaced the first-screen illustration with original **AI-generated cinematic control-room artwork**, optimized into a locally served WebP image. The existing original SVG remains as a fallback. No game logic, puzzle answers, gameplay rewards, 404 routing, navigation links or audio settings changed.
- Added subtle recording-camera framing, restrained atmospheric light, improved image grading, a stronger first-screen CTA and responsive treatment. All decorative effects respect reduced motion and never cover navigation or controls.
- Artwork uses generative AI (OpenAI image generation). **Disclose this accurately** in the hackathon submission. No art from other contestants or reference websites was copied.
- As with prior builds, test live HTTP response status on the final host after deployment. The script and asset code remain those from V14.

## What's new in V14

**Two small originality upgrades (no gameplay removed):**

- **The reactive watcher:** after repeated incorrect answers, a brief silent ghost message appears and the apparition grows more visible. Completing any of the three tape puzzles makes its face disappear briefly from the haunted computers. The reaction is nonblocking, keyboard-independent, reduced-motion-safe, and does not interfere with the visible escape links. It also reacts to missed Ghost Breaker catches and the secret transmission.
- **A message physically hidden behind the Ghost Breaker bricks:** each of the 18 cursed bricks covers part of an original sentence. As bricks are broken the letters become visible in their former positions; an accessible text readout fills in the fragments. Clear all 18 to reveal **THE STATION NEVER WENT SILENT.** The untimed accessible alternative reveals the same message. This is a story payoff, not a gate to leaving the site.

Audio in V16 is opt-in footsteps plus original ghost calls, off by default. All code and artwork are original. No new external dependencies or remote assets.

## What's new in V13

Original silent horror polish: a pale watcher appears among the haunted computers, with an optional cursor-reveal effect; puzzle sections gain subtle spectral shadows as visitors scroll; one brief quiet apparition may appear on desktop after scrolling. All these effects are decorative, never block controls, don't autoplay sound, and are suppressed or static under reduced-motion settings. The only sound remains opt-in footsteps. We attempted to inspect `https://dhuri404.onrender.com/` but the site was inaccessible from our web checker, so no specific effect, code, or asset from that site was copied.

## V12 gameplay retained

The section previously called **“Three reels. One truth.”** has been replaced with **Ghost Breaker**, a playable final challenge inspired by the *general* brick-breaker genre. We did **not** copy source code, music, artwork or assets from the reference link.

The player guides a **molten lava paddle**, bouncing a **floating ghost head** into 18 original haunted blocks. Clearing the blocks unlocks the **last seal**. The operator's final broadcast requires both **the three original tapes** and this seal. For screen-reader users, or anyone who prefers not to play a timed action game, there's a **short untimed alternative puzzle** inside the Ghost Breaker section. Neither option is needed to leave the error page.

### Entire experience remains on one scroll

1. Haunted computer-room opening with cursor lantern, optional footsteps and visible recovery links.
2. **The Dead Frequency** — find and lock the signal, then match pulse coils (Tape 01).
3. **The Storm Log** — restore the tide/bell/lighthouse chronology (Tape 02).
4. **The Last Relay** — repair the path from Coast to Home (Tape 03).
5. **Optional Crooked Aerial** — build the antenna for a bonus recording.
6. **Ghost Breaker** — steer the molten paddle, bounce the ghost head, smash 18 haunted blocks, recover the last seal (or use the untimed signal-code alternative).
7. **The Final Transmission** — uncover the operator's story and route recommendations after collecting three tapes and the last seal.
8. **The Way Out** — a permanent directory of working routes and direct links home, always available whether or not any games are completed.

### Ghost Breaker controls

- **Desktop:** move the mouse over the board, focus the canvas and use Left/Right arrows or A/D, or move the separate paddle slider.
- **Touch:** drag on the board, or move the paddle slider underneath.
- **Start / Pause / Reset:** buttons near the canvas. The game starts only after choosing Start, pauses when the browser tab is hidden, and has three chances per attempt.
- **Steady mode:** checked automatically for `prefers-reduced-motion`, and available to everyone; it slows the ghost head and widens the paddle.
- **Untimed alternative:** expand the accessible section and solve a clue using the station's story, with feedback and no time limit.
- **Audio:** no new sound effects, no autoplay; existing footsteps remain optional and off until enabled.

## File structure

```text
index.html                      # Home route, same game, HTTP 200
404.html                        # Full interactive missing-route page, HTTP 404
forecast/index.html            # Valid route
tides/index.html               # Valid route
about/index.html               # Valid route
contact/index.html             # Valid route
assets/game.css                # Layout, spotlight and horror artwork styling
assets/game.js                 # Three main puzzles, URL suggestions and narrative
assets/monitor-motion.js       # Living CRT interference and oscilloscope (V17)
assets/ghost-breaker.js        # Original ghost brick-breaker + secret message
assets/progression.js          # Three tape indicators and restored monitors
assets/antenna.js              # Optional original aerial mini-game
assets/atmosphere.js           # Site-wide cursor lantern and optional footsteps + ghost calls
assets/roaming-ghosts.js        # Site-wide decorative drifting ghosts
assets/roaming-ghost.svg        # Original compact ghost artwork
assets/cinematic-control-room.webp # Original AI-generated cinematic entrance art (NEW V15)
assets/haunted-consoles.svg    # Original haunted artwork, fallback
assets/the-watcher.svg        # Original silent watcher illustration
assets/haunt-effects.js       # Silent environmental reveals and scroll accents
assets/ghost-reactions.js     # Reactive watcher and tape/secret events (NEW)
assets/favicon.svg             # Station icon
netlify.toml                   # Netlify static-site configuration
dev-server.mjs                 # Local server with real HTTP 404 semantics
tests/smoke.mjs                # GET + HEAD HTTP regression tests
tests/v14_browser.py           # Reactive ghost, secret phrase, playthrough and layout checks
tests/breaker_physics.py       # Simulated full physics victory
tests/v17_monitors.py          # CRT alignment, reduced-motion and puzzle checks
```

## Run locally

Requires Node.js 18+ only for the development server, not for Netlify:

```bash
node dev-server.mjs 4173
```

Visit `http://localhost:4173/` for the valid homepage or `http://localhost:4173/forcast` for the missing-route game. No npm install or build command is necessary.

Run the automated local checks:

```bash
node tests/smoke.mjs
python tests/v14_browser.py   # requires Python Playwright + local Chromium
python tests/breaker_physics.py
```

## Deploy to Cloudflare Pages (the current host) or Netlify; verify HTTP 404

**Cloudflare Pages:** publish the project root (the folder that directly contains `index.html` and `404.html`) as a static site. Keep the existing Pages project and deploy a new version so the public URL stays the same. The custom root `404.html` is the missing-URL response; do not add a catch-all SPA rewrite that returns 200. Verify on the live domain:

```bash
curl -I https://paper-crane-pvt.pages.dev/
curl -I https://paper-crane-pvt.pages.dev/forcast
curl -I https://paper-crane-pvt.pages.dev/lost/ghost/station
curl -I https://paper-crane-pvt.pages.dev/assets/cinematic-control-room.webp
```

Expected document statuses: **200, 404, 404**; the new WebP asset should return **200**, with `Content-Type: image/webp`. Your Cloudflare Pages deployment settings, domain and output folder must be checked after publishing. The locally tested server does not prove the deployed response status. In the browser's DevTools → Network → Doc filter, reload both invented URLs and inspect the *document* status.

## Deploy to Netlify and test mandatory HTTP 404

1. Extract the project ZIP.
2. In the existing Netlify site, open **Deploys** and upload the **folder containing** `index.html` and `404.html` (not a parent wrapper folder).
3. Keep `404.html` at the published root. The included `netlify.toml` intentionally has **no** wildcard `/*` → `/index.html` 200 rewrite.
4. Check these URLs on the **deployed** site. Replace `YOUR-SITE`:

```bash
curl -I https://YOUR-SITE.netlify.app/
curl -I https://YOUR-SITE.netlify.app/forcast
curl -I https://YOUR-SITE.netlify.app/lost/ghost/station
curl -I https://YOUR-SITE.netlify.app/forecast/
```

Expect **200, 404, 404, 200**. Also open the two broken URLs in Chrome/Edge → DevTools → **Network** → **Doc** → reload, and verify the **document's** status is `404` (not `200` or `302`). Run tests in a fresh tab with no navigation history; the **Back to Earth** link must still work.

### Manual acceptance list

- Both invented shallow and nested URLs show the *same* game but return HTTP 404.
- Assets (including `ghost-breaker.js`) return HTTP 200, no console errors.
- 320/360px phone widths; mouse, touch and keyboard; no horizontal overflow.
- Sound off by default, one opt-in toggle for footsteps and soft ghost calls, no startling autoplay.
- `prefers-reduced-motion`; canvas controls and untimed alternative; screen-reader labels and announcements.
- Missing URL suggestion and always-visible exit links; no-JavaScript directory remains accessible.
- Clear 18 blocks (or solve the alternate clue) plus all three tape puzzles to unlock the final message. A dial sweep alone still earns no tape.
- Fail a puzzle twice to see the watcher react; solve a tape and the watcher should briefly vanish. The ghost brick game reveals the full sentence and the untimed alternative reveals the same words.

Browser layout and interaction checks run locally; **live Netlify status, real phone speaker playback, and hands-on screen-reader testing must still be checked after deployment**.

## Short submission story

> When visitors reach a missing web address, they find Station 40.4 FM — a radio station that never stopped listening. Three puzzles recover the tapes of its last storm. As a final guardian, a drifting ghost blocks the operator's last words behind cursed bricks. The visitor must return the ghost head with a molten paddle to release the broadcast, or decode its seal without timed controls. The final transmission reveals why the lighthouse went dark and how the operator kept one route home alive. A working route home is always visible; nobody is trapped by the games.

## Honest AI and asset disclosure (edit to reflect your team)

> ChatGPT assisted with concept brainstorming, implementation of the HTML/CSS/JavaScript games, original canvas artwork, accessibility considerations, automated tests and README drafts. Our team proposed the ghost-head/lava-paddle game and guided the theme and visual changes. Our team supplied a description of a brick-breaker mechanic and this reference URL: `https://404errorpagewithgames.netlify.app/`. We did not copy that site's code or assets. An original entrance artwork was generated with OpenAI image generation and optimized locally; other drawn game assets are original CSS/SVG/Canvas; no downloaded audio is included. [Add any other AI tools or third-party assets actually used.]

All submitted code and designs should be created during the official build window. Keep Git commit history and disclosure truthful. The hackathon's final deadline is **30 November 2026, 17:17 IST**.
