# Sway website

Static GitHub Pages site for swayfocus.com. GitHub runs no build step; the finished pages are in the repository.

- `/` English (default), then `/pt/`, `/es/`, `/fr/`, `/de/`, `/tr/`, `/ja/`, `/zh/`. A first visit to `/` moves to the browser's language when the site has it; a choice in the language menu is remembered and wins. `/en/` leads to `/`.
- The home pages, `/en/` and `sitemap.xml` are written by `python3 tools/pages/build.py`: layout in `build.py`, text in `copy_main.py` (English, Portuguese) and `copy_more.py` (the rest). Change those, not the HTML. All languages share `home.css`, `film.js`, `home.js` and `dust.js`.
- `sea.js` draws the opening film, the day, the lighthouse section and the closing sunrise as one live 3D scene (WebGL 2, three.js) that follows the scroll. The one canvas moves to the section on screen. It draws at the screen's resolution and lowers it only on slow machines. The hour table at the top of the file sets sky, light and sea colours.
- `film.js` moves the captions and starts `sea.js`. Without WebGL 2 it adds the class `flat` and the page uses the still pictures in `assets/sea/poster-*` and `assets/day`.
- `home.js` runs the rest: the clock and phone of the day, the twin, the guess, the lighthouse, the night sounds (made in the browser, no audio files) and the year ring.
- The twin in `home.js` and `dust.js` follows the app's `twin_painter.dart`; `assets/twin-glass.svg` is the glass around it. `assets/lights` are the app's twelve lights, rendered larger with its `tool/blender/lights.py`.
- With reduced motion on, or without JavaScript, the pages show the same content as stills.
- `privacy.html`, `terms.html`, `support.html` are English and use `styles.css`. `invite.html` is the page the app links to.
- `dust.js` is the star-dust scene: five Sway symbols made of the same grains, turned into each other by the button (WebGL 2; the section stays hidden without it).
- `assets/app` holds real app screens captured from the app's code (`{language}-*.webp`), the Blender iPhone frame laid over them (`frame.webp`) and the angled phones (`{language}-ph-*.webp`).
- Pictures should be at least as large as they are shown on a 2560 px wide screen at double density; `srcset` serves the smaller copies.
- When a script or `home.css` changes, raise the `?v=` in `tools/pages/build.py` (and in `film.js` for `sea.js`), then build.

## Rebuilding the 3D files

Only needed to change a model, the waves, a still picture or the library:

```
pip install bpy pillow numpy
python tools/sea/models.py raw.glb                 # models, from the Blender scene in tools/film
npx @gltf-transform/cli optimize raw.glb assets/sea/models.glb --compress meshopt --flatten false --join false --instance false --palette false --simplify false --texture-compress false
python tools/sea/sleeper.py <app repo>/tool/render/sleeper.py raw.glb    # the mascot; optimise it the same way into assets/sea/sleeper.glb
python tools/sea/waves.py assets/sea/waves.webp
node tools/sea/stills.js out                      # 4K stills from the live scene, needs playwright; save as webp, plus a half-size `-1920` (land) and `-1080` (port)
npm i three esbuild && npx esbuild tools/sea/three-parts.js --bundle --minify --format=esm --outfile=vendor/three.js
```

Deploy from branch: main / root.

## Widgets section

`tools/pages/widgets.py` builds the three phones as HTML; `home.js` moves them with one slider. The texts inside the phones are the app's own (`ios/MeditativeWidget/MeditativeData.swift` and the ARB files), and `assets/widgets/` holds the 3x frames from the app repository: `ios/MeditativeWidget/Assets.xcassets` (tide, mark, dial) and `experiments/widget-prototipleri/kareler/` (the rest). Update both when the app's widgets change.

## Mascot

The mascot is the app's sleeper (`lib/ui/living_core/sway_sleeper.dart`). It replaced the compass in a glass ball, which must not come back. Its texts are in `tools/pages/mascot.py`, its movement in `home.js`. The pictures in `assets/sleeper/` are the app's own render script at twice the size: copy `tool/render/sleeper.py` from the app repository, set `OPEN_CELL = (1600, 1280)` and run it with `out pose 48 0 3 4 5 6 7` (asleep, sprout, awake, yawn, happy, bloom) and `out open_night 48 0` (night), then save as webp. `app/sleeper.webp` (day phone) is a smaller copy of asleep with the sprout.

## Logo

The app draws its logo with `tool/render/sway_mark.py`. `assets/app/mark.webp` (header, footer) is the app's `assets/images/sway_mark.webp`; `assets/app-icon.png` and `assets/favicon.png` (cropped closer) come from the 1024 px iOS icon. Raise their `?v=` when they change.
