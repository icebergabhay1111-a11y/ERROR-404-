# Hackathon submission packet — The Dead Air Receiver (V17)

Prepared from the repository for the [haX.baby 404 Hackathon](https://hax.baby/hack404). **Review and adapt before pasting into the official submission workspace.**

## Links for the form

- **Public live site:** https://euphonious-torte-2ce678.netlify.app/
- **Broken URL (same host):** https://euphonious-torte-2ce678.netlify.app/forcast
- **Second broken URL for verification:** https://euphonious-torte-2ce678.netlify.app/lost/station-404
- **Public source repository:** https://github.com/icebergabhay1111-a11y/ERROR-404-
- **How to run:** see the root [README](README.md), under **Run locally**.
- **Team name/members:** _Fill in exactly as registered with haX.baby._
- **Optional 60-second walkthrough:** _Add link only if you recorded one._

**Live verification (30 November 2026): PASS for both tested broken document routes.** In Microsoft Edge DevTools → Network, team-provided screenshots show the following on the Netlify host:

| Missing URL path | Response type | HTTP status | Page rendered |
| --- | --- | --- | --- |
| `/forcast` | document | **404** | Custom Dead Air Receiver |
| `/lost/station-404` | document | **404** | Custom Dead Air Receiver |

The nested-route screenshot also shows locally hosted CSS, JS, SVG and WebP responses with status **200**. These screenshots verify the **missing-route status gate**; they do not by themselves certify other checks, including mobile/keyboard behavior, or the official submission. If the site is redeployed, verify again.

## Short project story (for the form)

**World: Haunted — The Last Transmission**

> A broken link leads to Station 40.4 FM, a coastal radio station whose night shift never ended. Visitors enter a haunted control room, follow distorted frequencies, rebuild the storm log, repair the last relay, and recover three lost tapes. A ghost-head brick-breaker guards the final seal, with an untimed alternative for players who need it. As the station slowly comes alive, the last transmission explains why the lighthouse failed and why one route home was kept open. The mystery responds to the visitor, but nobody has to play to leave: working routes and a clear way back are always visible. Missing pages use a real HTTP 404 response.

## How we built it (editable)

We built a lightweight single-scroll experience with vanilla HTML, CSS, and JavaScript, a real `404.html`, local artwork, an original canvas brick-breaker, accessible puzzle alternatives, browser-generated optional sound, and custom animation for the haunted control room. We developed and refined the game through playtesting and feedback. We used local route/interaction checks to guard against broken pages and unintended automatic puzzle completion.

_The team should confirm that this accurately describes work completed inside the 24-hour event window._

## AI assistance disclosure (include in submission)

> **ChatGPT (OpenAI)** assisted with concept exploration, HTML/CSS/JavaScript implementation, game mechanics, documentation, accessibility planning, and testing. The team proposed and directed the theme, requested gameplay changes, supplied reference mechanics, tested the experience, and selected the final design. **OpenAI image generation** produced the cinematic abandoned control-room image, converted to an optimized local WebP. The other visual effects and illustrations use locally authored CSS/SVG/Canvas; optional footsteps and ghost calls are synthesized with browser Web Audio. No third-party game code, graphics, or audio were copied.

**Before submitting:** add any other AI tools actually used (e.g. for coding, images, design, or research), and list any third-party assets or libraries if your team introduced them. Do not claim no AI was used.

## Asset credits

- `assets/cinematic-control-room.webp`: generated with **OpenAI image generation**, converted/optimized for local delivery.
- `assets/*.svg`, CSS visual effects, and Canvas game graphics: original game-specific visuals created with team direction and AI coding assistance.
- Footsteps and spectral vocalizations: browser-generated Web Audio, **no downloaded audio samples**.
- General brick-breaker and stacking gameplay conventions: inspiration only; no code or graphics from referenced third-party games were imported.
- External frameworks/remote fonts/analytics: none included in the current source.

## Pre-submit check (mandatory)

- [ ] Confirm `/` and the real station pages return **200**.
- [x] Confirm both shallow and nested broken URLs display the game and return **HTTP 404** for the **document** (Edge Network screenshots, 30 Nov 2026).
- [ ] Confirm the home/back exits work from a fresh browser tab.
- [ ] Confirm phone, keyboard, reduced-motion, mute, and accessibility alternatives are usable.
- [ ] Ensure the public repo's code and documentation match the **deployed** version.
- [ ] Confirm the work was produced during the authorized sprint.
- [ ] Verify the AI/asset disclosures and team members are complete.
- [ ] Submit live link, broken link, repo, story and disclosures before **30 Nov 2026, 17:17 IST**.

**Submission portal:** https://hax.baby/account?view=hack404&section=submission
