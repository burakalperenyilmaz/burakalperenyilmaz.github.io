# Sway website

Static GitHub Pages site for swayfocus.com. No build step.

- `/` Brazilian Portuguese (main market), `/en/` English. The two pages share `home.css`, `film.js` and `home.js`. Text lives in each HTML file.
- `film.js` plays the opening film: one shot of 120 steps in `assets/film/land` and `assets/film/port`, scrubbed by scroll. Outside steps 17 to 55 only the even steps are rendered (see `exists()` in `film.js`). `film.json` holds the horizon height per frame and `mask.webp` marks what the moving water must not bend.
- `home.js` runs the rest: the day, the twin, the guess, the lighthouse, the night sounds (made in the browser, no audio files) and the year ring.
- With reduced motion on, or without JavaScript, the pages show the same content as stills.
- `privacy.html`, `terms.html`, `support.html` are English and use `styles.css`. `invite.html` is the page the app links to.
- App screens are in `assets/screen-*-{pt,en}.webp`.

## Rendering the film

The scene is Blender Python in `tools/film` (`pip install bpy pillow`):

```
python tools/film/film.py 1536 864 14 out/land land 0-119:2,17-55:2,119 120
python tools/film/film.py 720 1280 14 out/port port 0-119:2,17-55:2,119 120
python tools/film/film.py 96 54 6 out/mask_land land 0-119 120 mask
python tools/film/film.py 63 112 6 out/mask_port port 0-119 120 mask
python tools/film/stills.py 1920 1080 24 out/day land dawn,morning,noon,dusk,night,off,on
python tools/film/stills.py 810 1440 24 out/day port dawn,morning,noon,dusk,night,off,on
python tools/film/pack.py out
```

Deploy from branch: main / root.
