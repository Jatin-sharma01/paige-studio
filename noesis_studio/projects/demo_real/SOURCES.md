# demo_real image sources

The images aren't in git (the repo ignores image files). Download them into `public/projects/demo_real/` before rendering:

| File | What | Source | Licence |
|---|---|---|---|
| `blue_marble_4k.jpg` | NASA Blue Marble world map, 4096×2048, equirectangular | https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg (a copy of NASA's Blue Marble used in the webgl-earth project) | NASA imagery, public domain [VERIFY the exact NASA source page before using in a published video] |
| `shipwreck.jpg` | J. M. W. Turner, *The Shipwreck* (1805), 960×662 | https://raw.githubusercontent.com/jcjohnson/neural-style/master/examples/inputs/shipwreck.jpg | Public domain (painting from 1805). For a real video, get a 3000 px+ scan from Wikimedia Commons or the Tate. |

```
curl -o public/projects/demo_real/blue_marble_4k.jpg https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg
curl -o public/projects/demo_real/shipwreck.jpg https://raw.githubusercontent.com/jcjohnson/neural-style/master/examples/inputs/shipwreck.jpg
npx remotion render Episode out/demo_real.mp4 --props=projects/demo_real/scenes.json
```
