# Verification log
Target Windows Edge and a relative production build.

## Windows desktop · 27 December 2026

Node 24.22.3, Three.js, Playwright and installed Edge. The tests create isolated browser profiles and use local Vite servers.

| Check | Result |
| --- | --- |
| npm run build | Passed. Vite reports a JS chunk over 500 kB with the bundled renderer. |
| npm test | Passed. No uncaught page errors or failed HTTP responses recorded on the passing run. |
| Opening screen | New Game, skip, pointer capture and the HUD observed in Edge. |
| Controller | Simulated W movement, repeating road, sign collision and grid routes from the square to all objectives and letters passed. |
| Full state progression | All 36 states passed in a development harness. Most travel is replaced with coordinate changes. Dialogue is skipped and timing windows are aligned. |
| Interactive memories | Correct register, watch and agreement responses, timed input, chase waypoint triggers and fire offerings passed. |
| Drawing and flight | Synthetic pointer events traced seven designs and the final pattern. Feedback-driven steering completed both flights. |
| Canal | Simulated movement to both controls, manual resets, delayed activation, final replay positions, gate opening and forward movement across the bridge passed. |
| Collectibles and endings | Twelve letters, collar, agreement, four memories, four ending choices and stored achievements passed. |
| Persistence | Page reload, Continue at the final checkpoint, pause, Medium preset, mute storage and resume passed. |
| npm run test:production | Relative deployment path, menu, HUD, movement input, hint and absence of window.qa passed. |

### Visual review

The gallery contains a 1920×1080 title capture and 1366×768 title, entrance, house, fire, field, canal, temple, drawing, flight, storm, shadow and finale captures. Reviewed the first pass and adjusted the sign depth, wall gables, windows, car, foliage, fire, kite shape and house camera. Rechecked the house from outside. The first launch found an invalid Sprite color access, now fixed. An asynchronous test import also triggered pause, so the harness now loads modules before movement.

A menu sample showed roughly 530 draw calls including the shadow pass. Updating the sun map at intervals reduced a subsequent non-refresh frame to around 270. This is a rendering counter, not a sustained FPS benchmark.

### Boundaries

No uninterrupted timed human run, auditory quality review, mobile support, multi-browser matrix or minimum GPU certification. Grid reachability does not certify every collision edge. Each test launch has a separate save. The automated harness does not test every wrong answer or wait a full minute for natural expiry.


### Hosted release

[GitHub Actions run 52077785529](https://github.com/Kavin-Raja-V/the-forgotten-sankranti/actions/runs/52077785529) built and published commit 62d76f9. On 27 December 2026, the [public site](https://kavin-raja-v.github.io/the-forgotten-sankranti/) returned HTTP 200 without authentication. The Playwright GAME_URL pass loaded the menu, started a new game, skipped the opening, obtained pointer lock, issued movement input and opened the hint. The development interface was absent. No failed HTTP response or uncaught page exception was reported.

## Art revision verification

- Baseline, five intermediate visual passes and final gallery taken with Edge. The comparable captures and performance data are in [VISUAL_REVIEW.md](VISUAL_REVIEW.md). The full gallery also includes the 1920 × 1080 menu and both puzzle types.
- Corrected the HUD update error found during the third pass and reran the capture. Fixed asynchronous photo textures, a trunk intersecting a roof, overlapping actors and camera obstructions in the well and underwater shots.
- The cinematic test captured eleven views including the register, accident, officer, Bujji, convergence and final watch. No page or console errors were reported on the completed pass.
- The development playthrough passed 36 states and four choices after the graphics changes. The loop test now serializes and restores two recordings, advances the clock to 59.99 seconds, crosses expiry, checks that the gate starts closed and then crosses the bridge by simulated movement. This exercises timeout logic without waiting sixty real seconds.
- Restoring the final checkpoint after a real page reload, changing settings and returning to play passed. The production build and relative-path browser smoke test also passed. The build emitted a large-chunk advisory for Three.js and its loaders. The full static site is approximately 15 MB.
