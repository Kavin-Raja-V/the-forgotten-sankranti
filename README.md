# మరచిన సంక్రాంతి · The Forgotten Sankranti

*Three days. Twelve years. One forgotten promise.*

![The village square at sunrise in the live Three.js menu](screenshots/hero.jpg)

[Play in a desktop browser](https://kavin-raja-v.github.io/the-forgotten-sankranti/) · [Controls](#controls) · [Test report](TEST_REPORT.md) · [Asset credits](ASSETS.md)

At 4:17 AM, a software engineer in Hyderabad gets a call from his late grandmother. A girl interrupts. “Anna… please don’t let me fall again.” The road home ends in a village dressed for a festival, with nobody in the streets.

This first-person supernatural mystery takes place over Bhogi, Makara Sankranti and Kanuma in the fictional Andhra village of Velugupalli. The harvest festival shapes the puzzles. Memories go into a Bhogi fire, a rice-flour muggu becomes a drawing puzzle and a kite string carries a promise. The cattle shelter, paddy, temple and irrigation canal connect the celebration to everyday village life.

## Playing

Choose **New Game**. Read at your own pace with **E**. Follow the gold diamond and approach the marked spot until an interaction appears. Look for Bujji near the veranda. Your checkpoint stays in this browser on this origin. Starting a chapter replaces that checkpoint and resets the timer. Pause with **Esc** to see active minutes and seconds. The achievement screen shows the final time. The timer includes conversations and puzzles, skips hidden tabs and pauses for the map, hint panel, journal and keepsakes. It stays in this browser.

| Input | Action |
| --- | --- |
| WASD, mouse | Move and look. Arrow keys or drag also turn the camera |
| Shift, Space, C | Sprint, jump, crouch |
| V | Replay the current English performance when available |
| E or left click with captured mouse | Interact |
| Right click | Inspect a nearby object or see a hint |
| F | Toggle lantern |
| M, Tab | Map, current objective and hint |
| I, J | Inventory and letters, journal |
| R | Record a loop, restart flight or retry the chase |
| Esc | Pause or skip a conversation |

- **Living Muggu** — connect dots along every edge exactly once. A hint marks the next dot on a suggested route.
- **Rooftop flight** — steer with A and D, release line with W and reel with S. Stay in each gold ring briefly and watch the wind and tension indicators.
- **Echoes** — each minute can leave a recording. Experiment with holding a mechanism and pressing R. A recording repeats the timing of your actions.
- **Letters** — search for twelve envelopes. Explore earlier clues as well to discover a fourth ending.

![The village square at dusk](screenshots/portraits/evening.jpg)
![Festival lane](screenshots/portraits/festival.jpg)

![Living Muggu puzzle](screenshots/muggu.jpg)
![Kite flight above Velugupalli](screenshots/flight.jpg)

## Local development

Use Node.js 24 and npm. A WebGL 2 desktop browser and keyboard are required.

```sh
git clone https://github.com/Kavin-Raja-V/the-forgotten-sankranti.git
cd the-forgotten-sankranti
npm ci
npm run dev
```

Open the address Vite prints. Serve over HTTP, including for local testing.

```sh
npm run build
npm run preview
npm test
npm run test:production
npm run test:sound
npm run test:budget
npm run test:timed
node tests/visual.mjs after
node tests/cinematics.mjs
```

The earlier timed test finished in **15 min 26 s** with all twelve letters. It starts from New Game with a clean browser profile. It reads captions at 150 words per minute plus a short transition, follows the collision grid, collects all letters and chooses the hidden ending. Follow the objective timestamps in `.qa/timed.log`. Run `node tests/timed.mjs --rehearse` to check navigation with short reading delays. The sound test checks replay, cancellation, mute, browser decoding and legacy saves. Its local listening sample stays under `.qa`.

The two screenshot scripts write the visual regression gallery and cinematic camera checks. [Compare the original and revised village](VISUAL_REVIEW.md).

The browser tests launch installed Microsoft Edge through Playwright. Set the BROWSER environment variable to chrome to use installed Chrome. The tests start their own servers. Set GALLERY to 1 for the extended development screenshot pass. Use [the test report](TEST_REPORT.md) to distinguish simulated progression from real-time play.

## Architecture

```mermaid
flowchart LR
  Input[Keyboard and pointer] --> Main[Game state and HUD]
  Story[Chapter data] --> Main
  Main <--> Save[(LocalStorage)]
  Main --> Puzzles[Muggu, flight and echo simulation]
  Main --> Routes[Collision and pathfinding]
  Main --> Sound[Web Audio]
  Routes --> Scene[Village and characters]
  Puzzles --> Scene
  Scene --> Effects[Weather and shaders]
  Effects --> Renderer[Three.js WebGL 2]
```

| Path | Responsibility |
| --- | --- |
| src/main.js | Controller, modes, checkpoints, cameras and interaction routing |
| src/story.js | Chapters, dialogue, objectives and letters |
| src/mechanics.js | Stroke validation, flight physics, timed recording and replay |
| src/art.js, src/world.js | Materials, meshes, instancing and collision bounds |
| src/routes.js | Line of sight and navigation grid |
| src/landscape.js, src/craft.js | Terrain materials, foliage, model loading, carpentry and architectural details |
| src/actors.js, src/villagers.js, src/atmosphere.js | People, companion animation, sky and weather |
| src/finish.js, src/elements.js | Contact shadows, colour grading, canal reflections and smoke |
| src/memories.js, src/effects.js | Cutscene staging, character reveals and memory effects |
| src/sound.js, src/style.css | Audio and interface |
| public/ | Local textures, stills, music, performances, effects and licenses |
| tests/, screenshots/ | Browser automation and in-engine captures |

## Delivery and performance

The build writes a static, relative-path site to **dist/**. Upload that folder’s contents to a static server. GitHub Pages uses [the Actions workflow](.github/workflows/pages.yml) on pushes to main. For a fork, select GitHub Actions under Settings → Pages. No API keys or server application are needed.

The engine merges static masonry, batches repeated geometry into instanced draws, caps pixel density, refreshes the shadow map periodically and can reduce resolution under sustained load. On slower GPUs, choose Low or Medium to disable contact shadows, bloom and sun shadows. Low also disables anti-aliasing and simplifies repeated scenery. Rain runs on the GPU and background festival gestures update at up to 36 Hz. These controls are individually adjustable. Water reflections update near the canal. Audio adds about 5.3 MB to the static build and starts after player input. The frame counter is available in Settings.

## Scope and credits

The visual style mixes procedural 3D scenery with cinematic stills. Characters are stylized and procedurally animated. English audio covers 23 lines, including six performances by the farmer, Amma and Ravi and 17 narrated passages. All seven muggu memories have narration. Other lines remain captioned, with English translations of selected Telugu dialogue. A three-movement original instrumental score accompanies key events. Settings provide independent music, dialogue, ambience and effects levels. The road and accident are condensed scenes. Flight and the sluice use game physics. Progress is local, and a reload returns to the last checkpoint. Completed echo recordings remain available on the next loop. First-time human playtime and performance on low-end hardware remain unverified.

Developed with OpenAI Codex from a supplied story and design brief. AI assistance included programming, dialogue adaptation, artwork and test development. [ASSETS.md](ASSETS.md) lists the generated stills, Poly Haven materials, typography, engine and license notices. Original code is available under the [MIT License](LICENSE). Third-party assets keep their respective terms.
