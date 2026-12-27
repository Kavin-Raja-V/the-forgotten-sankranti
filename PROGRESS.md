# Development log
Empty directory inspected. Node 24, npm, git and Edge detected. Installed Vite, Three, Fontsource and Playwright. No existing remote.

- World built with CC0 textured geometry, navigation, environmental effects, procedural sound and four generated memory stills. The generated score could not be saved. No soundtrack file is shipped.
- Implemented all objective states, puzzle mechanics, interaction modes and four endings. Simplified character geometry, cutscenes and ambient behavior remain the chief visual limitations.
- Verified development progression and relative production hosting with Playwright. See TEST_REPORT.md and screenshots.
- Created Kavin-Raja-V/the-forgotten-sankranti and enabled the Pages Actions source. The first deployment of 62d76f9 passed. Anonymous Edge verification reached playable controls and the hint panel. See [the published game](https://kavin-raja-v.github.io/the-forgotten-sankranti/).


## Second release
The revised art, loaders, shaders, memory staging, character movement and saved echoes have passed the local test suite. See VISUAL_REVIEW.md, TEST_REPORT.md and ASSETS.md. Production output is in dist. Future work includes full performance coverage on other devices, a timed human playthrough and further character animation. The audio scope remains procedural effects.

## Character, sound and playthrough revision

- Shaped faces, eyes, woven fabric, tailored uniforms and articulated hands now support close-up conversations. Bujji’s movement uses stride distance. Echoes and the pursuing silhouette move their limbs. The festival crowd shares instance buffers.
- Added three original music cues, six English performances in three roles and six edited sound effects. Web Audio handles speech ducking, skips, replay, spatial panning and separate levels. The other roles remain captioned.
- Added a wall-clock Playwright traversal, a voice and mute test, and extra cinematic shot checks. The traversal exposed a collision at the canal checkpoint. The recovery branch now relocates affected saves at objectives 20 and 21.
- See [verification](TEST_REPORT.md) and [the screenshot comparison](VISUAL_REVIEW.md) for results and limitations.
- The full real-time browser route reached the hidden ending in 15 minutes 26 seconds. Added a gradual evening sky, optional puzzle guidance, an opening festival note and separate bloom and anti-aliasing switches. The ending card now has a distinct subtitle.

## Narration, close-ups and Low preset

- Added 17 English narration cues, including the seven muggu memories. The game ships 23 spoken lines, three music cues and six edited effects. Remaining dialogue still has captions.
- Revised the faces, hair, fabric, gaze, jewelry, framing and paper kite. [See the comparison](VISUAL_REVIEW.md).
- Moved rain motion to the GPU, limited the background crowd update rate, reused static transforms and reduced repeated scenery detail on Low. Adaptive render resolution can recover when performance improves.
- Added an active playtime counter to pause and the achievement screen. Checkpoints store elapsed milliseconds and old saves default to zero. A real player can now time a run locally.
