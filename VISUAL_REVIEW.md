# Velugupalli in the morning and the rain

Captured in Edge at 1366 × 768 with Playwright. Each pair uses the same story state and player location. The menu camera was reframed. Wind, sunlight, particles and the dog's arrival vary with capture time. Click any frame for the original resolution.

| Before | After |
| --- | --- |
| ![Title before](screenshots/before/menu.jpg) | ![Title after](screenshots/after/menu.jpg) |
| ![Village entrance before](screenshots/before/entry.jpg) | ![Village entrance after](screenshots/after/entry.jpg) |
| ![Paddy before](screenshots/before/fields.jpg) | ![Paddy after](screenshots/after/fields.jpg) |
| ![Veranda before](screenshots/before/home.jpg) | ![Veranda after](screenshots/after/home.jpg) |
| ![Family home before](screenshots/before/inside.jpg) | ![Family home after](screenshots/after/inside.jpg) |
| ![School before](screenshots/before/school.jpg) | ![School after](screenshots/after/school.jpg) |
| ![Temple before](screenshots/before/temple.jpg) | ![Temple after](screenshots/after/temple.jpg) |
| ![Banyan before](screenshots/before/banyan.jpg) | ![Banyan after](screenshots/after/banyan.jpg) |
| ![Well before](screenshots/before/well.jpg) | ![Well after](screenshots/after/well.jpg) |
| ![Bhogi memory before](screenshots/before/fire.jpg) | ![Bhogi memory after](screenshots/after/fire.jpg) |
| ![Floodgate before](screenshots/before/river.jpg) | ![Floodgate after](screenshots/after/river.jpg) |
| ![Storm before](screenshots/before/rain.jpg) | ![Storm after](screenshots/after/rain.jpg) |

## What changed

- Palm fronds use a curved surface and cutout leaflets. The paddy uses crossed swaying clusters with bent grain heads. Banyan branches now carry fine leaf groups. The trunk leaves space for the chest and characters.
- Continuous ground blends soil, dry tracks and grass. A texture holds contact shading under structures and lights. A separate depth pass adds short-range shading in the upper presets.
- Timber shutters, turned bases, carved doors, rafters, dishes, cloth, a picture shelf and classroom benches distinguish the school and home. The temple has pilasters, recessed niches and a barrel crest.
- The floodgate has a winding drum and braces. A reflected camera updates near the water. Ripples use a generated tiling normal texture. Animated rain streaks and wet ground change the scene on Kanuma.
- Blue and amber fire use animated noise, wind-driven smoke, rising embers and a colour-matched local light. The menu, loader and objective display share the colour and geometry of the festival designs.

## Rendering samples

The measurements below come from [the original run](screenshots/before/profile.json) and [the final run](screenshots/after/profile.json). Each view uses six warmup frames and 45 requestAnimationFrame intervals in headless Edge. The samples include the cost of the active rendering effects. The revised counters include nested reflection and post-processing draws. Frame pacing is affected by display refresh, scheduling and GPU load. These short runs cannot establish performance on other computers.

| View | FPS before → after | 95th percentile frame time, ms | Average draw calls | Triangles per frame |
| --- | ---: | ---: | ---: | ---: |
| Menu | 86.4 → 66.1 | 20.8 → 20.9 | 288 → 266 | 1,726,583 → 522,447 |
| Entry | 59.4 → 80.0 | 27.7 → 20.7 | 406 → 266 | 1,814,982 → 523,005 |
| Canal | 137.9 → 102.9 | 7.1 → 13.9 | 114 → 97 | 1,391,604 → 418,051 |
| Rain | 84.1 → 74.5 | 20.8 → 20.9 | 274 → 207 | 1,727,690 → 503,177 |

The entry gained the most from replacing individual stalks and merging masonry. The new depth, colour and reflection passes add GPU work. The menu, river and rain showed lower average frame rates despite fewer triangles. Choose Medium to skip the contact and grading pass, or reduce render scale. Close-up actors, cattle and background architecture still use simplified forms.

## Reproduction

Run `node tests/visual.mjs review` after `npm ci` to make another gallery under `screenshots/review`. Run `node tests/cinematics.mjs` to exercise the memory cameras. The latter includes story spoilers. These scripts need installed Edge or a Chrome channel selected with BROWSER. The development controls are omitted from the production build.

## Character revision

| Shot | Previous build | Revised build |
| --- | --- | --- |
| Officer in the rain | ![Ravi before](screenshots/portraits/officer-before.jpg) | ![Ravi after](screenshots/cinema/officer.jpg) |
| Lock house | ![Bujji before](screenshots/portraits/bujji-before.jpg) | ![Bujji after](screenshots/cinema/bujji.jpg) |
| The last kite | ![Convergence before](screenshots/portraits/merge-before.jpg) | ![Convergence after](screenshots/cinema/merge.jpg) |

Previous captures come from the published aa4a6c9 revision. The new shots use the same story beats with revised staging. The officer comparison includes a change of speaker. The earlier camera placed him against a pillar. Moving him onto the step allowed a side-lit view of the face, cap, shoulder insignia and chest pockets. The old lock house view showed the back of a dog that was running in place. The new shot follows his turn and shows his white muzzle.

[Grandmother](screenshots/cinema/elder.jpg) · [Veranda](screenshots/cinema/veranda.jpg) · [Temple](screenshots/cinema/temple.jpg) · [Chinni](screenshots/cinema/sister.jpg)

The portraits remain stylized. Geometry defines the facial contours, blouse and shirt folds, bangles, glasses and hair. Expressions use a small set of independently animated parts. Lip motion follows recorded amplitude for Ravi’s close-up. Other speaking poses are procedural and do not model phonemes.

## Character and kite framing

These Edge captures compare the same dialogue lines from the previous public build (a1b2bbd) and this revision.

| Scene | Previous | Revised |
| --- | --- | --- |
| Lakshmamma | ![Previous framing](screenshots/portraits/elder-before.jpg) | ![Revised face, glasses and pallu](screenshots/cinema/elder.jpg) |
| Chinni | ![Previous framing](screenshots/portraits/sister-before.jpg) | ![Revised framing and kite](screenshots/cinema/sister.jpg) |

Moving closer made the old kite fill the right edge of the frame. Scaling it to Chinni's height and adding the white paper repair makes the inspection clue visible in her scene. The new camera keeps her hands above the captions. Lakshmamma's age lines, silver hair, woven border and jewelry are clearer in the closer view. Both characters still use stylized geometry and procedural eye movement.
