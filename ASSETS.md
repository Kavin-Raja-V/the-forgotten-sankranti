# Art direction
Festival reference [Kovvali, Andhra Pradesh](https://beahrselp.berkeley.edu/news/global-mutir%C3%A3o-kovvali-village-sankranti-collective-action). Reference only.

## Downloaded materials

All rows below use the [Poly Haven CC0 license](https://polyhaven.com/license). No attribution is required. Each material stem denotes both `public/<stem>_diff.jpg` and `public/<stem>_nor_gl.jpg`. The diffuse map is sRGB and the OpenGL normal map is linear. Three.js loads the images through its texture loader. The panorama is a resized tonemapped JPEG.

| Asset and source | Creators | Stem or path |
| --- | --- | --- |
| [Dry Ground 01](https://polyhaven.com/a/dry_ground_01) | Rob Tuytel | dry_ground_01 |
| [Plastered Wall 02](https://polyhaven.com/a/plastered_wall_02) | Charlotte Baglioni | plastered_wall_02 |
| [Weathered Planks](https://polyhaven.com/a/weathered_planks) | Dario Barresi and Dimitrios Savva | weathered_planks |
| [Roof Tiles 14](https://polyhaven.com/a/roof_tiles_14) | Rob Tuytel | roof_tiles_14 |
| [Stone Wall 02](https://polyhaven.com/a/stone_wall_02) | Dario Barresi and Charlotte Baglioni | stone_wall_02 |
| [Grass Path 2](https://polyhaven.com/a/grass_path_2) | Rob Tuytel | grass_path_2 |
| [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal and Jarod Guest | public/sky.jpg |

## Runtime and type

- [Three.js](https://github.com/mrdoob/three.js) by the Three.js authors, MIT. Bundled via npm including RoundedBoxGeometry. Preserve the notice in [three.txt](public/licenses/three.txt).
- [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) by the Cormorant Project Authors, SIL Open Font License 1.1. Latin 500 and 600 via `node_modules/@fontsource/cormorant-garamond`. Preserve [the license and copyright](public/licenses/cormorant.txt).
- [Noto Serif Telugu](https://github.com/notofonts/telugu) by the Noto Project Authors, SIL Open Font License 1.1. Telugu 600 via `node_modules/@fontsource/noto-serif-telugu`. Preserve [the license and copyright](public/licenses/telugu.txt).
- Vite emits local fonts under `dist/assets` and copies notices to `dist/licenses`. Package versions are locked in package-lock.json.

## Project artwork

The story and requested Telugu lines come from the supplied game brief. OpenAI image generation produced the four fictional stills in `public/memories.png`. The game selects quadrants of this sheet for memories and the TV. Environment models, kites, characters, shaders and designs are constructed in JavaScript. Web Audio synthesizes the environmental and interaction sounds. The audio revision below adds original recorded cues and speech. The additional prop models are credited below. The screenshots are captures of the running game.


## Village art revision

The following [Poly Haven CC0](https://polyhaven.com/license) assets need no attribution. Downloaded the glTF sources and texture maps through the Poly Haven API. The model files were welded and simplified with glTF Transform and Meshoptimizer. The maps were converted with Sharp. The preparation tools are not part of the browser build.

| Source | Creator | Shipped file under public/ |
| --- | --- | --- |
| [Brass Pot 01](https://polyhaven.com/a/brass_pot_01) | Rico Cilliers | brass_pot_01.glb |
| [Planter Pot Clay](https://polyhaven.com/a/planter_pot_clay) | Amal Kumar | planter_pot_clay.glb |
| [Potted Plant 01](https://polyhaven.com/a/potted_plant_01) | Rico Cilliers | potted_plant_01.glb |
| [Bananas](https://polyhaven.com/a/bananas) | Alexander Shulha | bananas.glb |
| [Palm Bark](https://polyhaven.com/a/palm_bark) | Charlotte Baglioni | palm_bark |
| [Bark Brown 01](https://polyhaven.com/a/bark_brown_01) | Rob Tuytel | bark_brown_01 |
| [Sandy Gravel](https://polyhaven.com/a/sandy_gravel) | Charlotte Baglioni | sandy_gravel |
| [Worn Cracked Plaster](https://polyhaven.com/a/worn_cracked_plaster) | Amal Kumar | worn_cracked_plaster |

The last four rows use the suffixes `_Diffuse.webp`, `_nor_gl.webp` and `_Rough.webp`. Apply sRGB to diffuse only. Water, GLTFLoader and BufferGeometryUtils use the bundled Three.js MIT license. The muggu vector, cloth, leaves, garlands, water normals and contact shading are original procedural project artwork.


## Character and audio revision

- All additional head, body, fabric, dog and crowd geometry and animations are generated in the game. No third-party character meshes or motion captures are required.
- OpenAI Sound generated the instrumental suite for this project. The edited movements in `public/audio/` are Dawn (42.50 s), Sluice (45.30 s) and Flight (35.15 s). Bamboo flute and plucked strings introduce the village, low strings and drums accompany the investigation, and piano with strings closes the story.
- OpenAI Sound generated the six English dialogue cues from the existing script. The farmer speaks in `farmer.mp3`, Amma in `amma.mp3`, and Ravi in `register.mp3`, `reply.mp3`, `instructions.mp3` and `vigil.mp3`. The recorded delivery of Ravi’s canal reply has a hesitant opening. The captions retain the complete scripted line.
- Original Sound effects cover the dog, lock, kite paper, submersion, bronze bell and passing storm. The game mixes them with its procedural soundscape. The game uses local MP3 files, edited for timing, fades and loudness with FFmpeg. The raw generation data and authoring tools are excluded from distribution.

## English narration and revised artwork

OpenAI Sound generated the 17 English narration passages from the game script. The edited MP3s cover the photograph, road, population, calendar, morning, newspaper, seven symbol memories (memory0 through memory6), report, envelopes, warmth and leaves. Each file plays on demand. The spoken delivery varies slightly across the recording.

The repaired kite's paper grain, stitched seam, border and shading are original canvas artwork generated in the browser. The sari pattern, ornaments and hair details are part of the procedural character rigs.
