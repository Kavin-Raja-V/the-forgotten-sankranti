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

No uninterrupted timed human run, mobile support, multi-browser matrix or minimum GPU certification. Grid reachability does not certify every collision edge. Each test launch has a separate save. The automated harness does not test every wrong answer or wait a full minute for natural expiry.


### Hosted release

[GitHub Actions run 52077785529](https://github.com/Kavin-Raja-V/the-forgotten-sankranti/actions/runs/52077785529) built and published commit 62d76f9. On 27 December 2026, the [public site](https://kavin-raja-v.github.io/the-forgotten-sankranti/) returned HTTP 200 without authentication. The Playwright GAME_URL pass loaded the menu, started a new game, skipped the opening, obtained pointer lock, issued movement input and opened the hint. The development interface was absent. No failed HTTP response or uncaught page exception was reported.

## Art revision verification

- Baseline, five intermediate visual passes and final gallery taken with Edge. The comparable captures and performance data are in [VISUAL_REVIEW.md](VISUAL_REVIEW.md). The full gallery also includes the 1920 × 1080 menu and both puzzle types.
- Corrected the HUD update error found during the third pass and reran the capture. Fixed asynchronous photo textures, a trunk intersecting a roof, overlapping actors and camera obstructions in the well and underwater shots.
- The cinematic test captured eleven views including the register, accident, officer, Bujji, convergence and final watch. No page or console errors were reported on the completed pass.
- The development playthrough passed 36 states and four choices after the graphics changes. The loop test now serializes and restores two recordings, advances the clock to 59.99 seconds, crosses expiry, checks that the gate starts closed and then crosses the bridge by simulated movement. This exercises timeout logic without waiting sixty real seconds.
- Restoring the final checkpoint after a real page reload, changing settings and returning to play passed. The production build and relative-path browser smoke test also passed. The build emitted a large-chunk advisory for Three.js and its loaders. The full static site is approximately 15 MB.

## Character and sound verification

- Edge decoded all 15 packaged MP3s. The sound test tapped the final bus to verify playback and zero output after mute. It checked the farmer’s line through completion and replay, the other five performances, early cancellation, and recovery of old saves at the two affected objectives. A local recording of the farmer over the score was reviewed. Shortened a lock effect to remove an unrelated sound at the tail.
- The production output measures 18,663,253 bytes, including 3,681,660 bytes of audio. Vite still reports its large JavaScript chunk advisory. The generated JavaScript is about 215 kB gzipped.
- Character checks cover the veranda, grandmother, temple, Chinni, the officer, Bujji and convergence. See [the captures](VISUAL_REVIEW.md). Character motion uses procedural poses. The speech test verifies playback and cancellation, not phoneme accuracy.
- One rehearsal was blocked at the investigation file. Arjun’s post-flashback position lay inside a temple pillar, and whether he could escape depended on the length of a frame. The new spawn clears the pillar. The test route also needed to follow the changing goal after each recorded echo and the first row of temple lamps.


### Full timed route

**15 min 26 s**, from New Game through the hidden ending. Edge at 1366 × 768, 27 December 2026. [Objective log](tests/timed-results.txt) and [finish screen](screenshots/portraits/timed.jpg). The repeated title in this capture was subsequently fixed in the [final ending card](screenshots/cinema/award.jpg).

The Playwright runner used keyboard, mouse, click and drawing events with read-only position, puzzle and goal telemetry. It traversed all 36 objectives and 12 letters with no warps, save injection, artificial clock steps or dialogue skips. It advanced 87 pages at 150 words per minute plus 750 ms per page and waited for the six spoken lines. It played the timing challenges, chase, seven patterns, both kite flights, two recorded holds, bridge crossing and final rituals. This scripted route knows the answers. It does not measure first-time human completion time.

| Event | Elapsed |
| --- | --- |
| Arrival after opening | 01:00 |
| Well | 03:22 |
| Living Muggu | 05:00 |
| Rooftop flight | 06:30 |
| Sluice | 08:14 |
| Diary | 09:45 |
| Letter search | 11:00 |
| Final flight | 14:00 |
| Achievement | 15:26 |

62,021 frame intervals had a median of 13.9 ms and a 95th percentile of 27.9 ms. The longest interval was 2.48 seconds. Other Edge tests ran during portions of the traversal. No sustained frame-time guarantee is implied. A separate traversal after the Bujji, crowd, effects and replay changes finished in 192.3 seconds with abbreviated reading delays. Later adjustments covered the ending card, hints, loading screen, dusk and graphics controls.

The [final 45-frame samples](screenshots/portraits/profile.json) measured 73.6 FPS on the menu, 84.1 at entry, 111.7 at the river, 81.0 in rain and 85.3 looking down the festival street. The latter averaged 124 draws, including the animated crowd. Values are specific to this machine and camera.

The release regression also covered a wrong register response, a failed fire offering, reset and clue display, inventory access, the Low and Medium presets and persisted bloom, anti-aliasing and mute settings after reload. All passed.

The [first public deployment of this revision](https://github.com/Kavin-Raja-V/the-forgotten-sankranti/actions/runs/52089467662) returned HTTP 200 and passed the movement and hint checks. A rapid pair of Escape presses during the hosted sound test exposed a race when mouse capture arrived after the pause panel opened. The controller now releases delayed pointer lock outside walk mode. The local sound and production checks passed after the change.

### Hosted checks for a1b2bbd

[GitHub Actions run 52089928531](https://github.com/Kavin-Raja-V/the-forgotten-sankranti/actions/runs/52089928531) deployed a1b2bbd. Anonymous access to GitHub Pages returned HTTP 200 and the expected index-CsxExSmQ.js bundle. On that site, Edge played and replayed the farmer's warning, skipped into pause, opened Settings without pointer capture, confirmed silent output on mute and decoded all 15 audio assets. A second clean browser session passed the production HUD, movement and hint checks with no development interface. The production ZIP contains 55 files.

## Character, narration and performance update

Edge checked the revised cutscenes, all 36 objectives and all four choices. The playtime checks covered hidden and paused intervals with a controlled clock, then real pause, resume and Continue after reloading in Edge. The local audio test decoded all 32 MP3s and checked playback, replay, cancellation, mute and recovery of older checkpoints. An initial settings test was interrupted by Vite reloading mid-run. The harness now disables watching. The repeat passed.

### Low preset

Run `npm run test:budget` in Edge. Each fixed camera warms up for 22 frames and samples 100 frame intervals at 1366 × 768 with a 751-pixel-wide drawing buffer. The second pass sets the browser's CPU throttling rate to 4. [Previous measurements](screenshots/portraits/low-before.json) and [new measurements](screenshots/portraits/low-after.json) include frame interval percentiles, draws and triangles.

| View | Previous triangles | New triangles | Reduction | 4× CPU slowdown, previous FPS | 4× CPU slowdown, new FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Entrance | 485,100 | 377,412 | 22.2% | 64.6 | 63.4 |
| Festival street | 457,260 | 353,692 | 22.6% | 91.1 | 83.7 |
| Storm | 491,819 | 384,101 | 21.9% | 67.0 | 68.9 |

Both unthrottled runs reached 144 FPS in all three views. The triangle reduction is consistent. Throttled frame rates varied between runs, with lower values at the entrance and festival street in this sample. The desktop GPU was unchanged. These tests cannot establish low-end device performance. The 15:26 route above is an automated run on the previous revision. First-time human playtime is unmeasured.

### Published release 6f600cf

[The Pages workflow](https://github.com/Kavin-Raja-V/the-forgotten-sankranti/actions/runs/52092157088) succeeded. The public page returned HTTP 200 with the expected index-DfqIp4C-.js bundle. Fresh anonymous Edge sessions verified the game HUD, movement, hints, active playtime across a pause and reload, replay, skip, mute and decoding all 32 audio files. The production preview also passed the controls and timer checks. All 72 ZIP entries matched the local build byte for byte.

The [accelerated traversal](tests/accelerated-results.txt) reached the [hidden ending](screenshots/cinema/accelerated-ending.jpg) in 191.5 seconds. Its on-screen timer read 03:11. The run covered 36 objectives, 12 letters and 87 caption pages. All 23 voiced pages started audio. It advances lines early, so this test measures navigation and cue triggering. It does not measure natural reading time. Frame intervals had a median of 13.9 ms, a 95th percentile of 27.8 ms and a maximum of 2.14 seconds. Hosted checks ran concurrently during part of the route.
