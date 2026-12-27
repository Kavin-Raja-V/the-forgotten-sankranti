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

The story and requested Telugu lines come from the supplied game brief. OpenAI image generation produced the four fictional stills in `public/memories.png`. The game selects quadrants of this sheet for memories and the TV. Environment models, kites, characters, shaders and designs are constructed in JavaScript. Web Audio synthesizes the environmental and interaction sounds. No recorded soundtrack, dialogue or external models are included. The screenshots are captures of the running game.

