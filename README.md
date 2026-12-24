# Sway website

Static GitHub Pages site for swayfocus.com. No build step.

- `/` Brazilian Portuguese (main market), `/en/` English. The two pages share `home.css`, `film.js`, `home.js` and `dust.js`. Text lives in each HTML file.
- `sea.js` draws the opening film, the day, the lighthouse section and the closing sunrise as one live 3D scene (WebGL 2, three.js) that follows the scroll. The one canvas moves to the section on screen. It draws at the screen's resolution and lowers it only on slow machines. The hour table at the top of the file sets sky, light and sea colours.
- `film.js` moves the captions and starts `sea.js`. Without WebGL 2 it adds the class `flat` and the page uses the still pictures in `assets/sea/poster-*` and `assets/day`.
- `home.js` runs the rest: the clock and phone of the day, the twin, the guess, the lighthouse, the night sounds (made in the browser, no audio files) and the year ring.
- With reduced motion on, or without JavaScript, the pages show the same content as stills.
- `privacy.html`, `terms.html`, `support.html` are English and use `styles.css`. `invite.html` is the page the app links to.
- `dust.js` is the star-dust scene: five Sway symbols made of the same grains, turned into each other by the button (WebGL 2; the section stays hidden without it).
- `assets/app` holds real app screens captured from the app's code (`{pt,en}-*.webp`), the Blender iPhone frame laid over them (`frame.webp`) and the angled phones (`{pt,en}-ph-*.webp`).
- Pictures should be at least as large as they are shown on a 2560 px wide screen at double density; `srcset` serves the smaller copies.
- When a script or `home.css` changes, raise its `?v=` in both HTML files.

## Rebuilding the 3D files

Only needed to change a model, the waves, a still picture or the library:

```
pip install bpy pillow numpy
python tools/sea/models.py raw.glb                 # models, from the Blender scene in tools/film
npx @gltf-transform/cli optimize raw.glb assets/sea/models.glb --compress meshopt --flatten false --join false --instance false --palette false --simplify false --texture-compress false
python tools/sea/waves.py assets/sea/waves.webp
node tools/sea/stills.js out                      # 4K stills from the live scene, needs playwright; save as webp, plus a half-size `-1920` (land) and `-1080` (port)
npm i three esbuild && npx esbuild tools/sea/three-parts.js --bundle --minify --format=esm --outfile=vendor/three.js
```

Deploy from branch: main / root.
