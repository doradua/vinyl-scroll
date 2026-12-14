# Vinyl, on scroll

A single-page, scroll-driven story about a vinyl record, built with plain HTML, CSS and JavaScript — no libraries, no build step.

As you scroll:

1. The beige **Vinyl** sleeve turns to show the back (Melody 1–8).
2. The record slides out and lands on the turntable.
3. The tonearm swings over, lowers the needle into the first groove and the record **starts spinning**.
4. The deck is yours: **Play / Pause**, **33⅓ / 45**, or drag the arm yourself.
5. Keep scrolling and the camera dives through the label hole into an attic where the instruments play on their own.
6. After a few seconds, **Start over** takes you straight back to the beginning.

Everything is a pure function of scroll progress, so scrolling back up plays the story in reverse. The page respects `prefers-reduced-motion`.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8765
```

Then visit <http://localhost:8765>.

## Structure

Everything lives in `index.html`:

- **CSS** — the warm brown stage, the sleeve, the turntable and the attic animations.
- **3D world** — the sleeve, record and deck are DOM elements in a CSS 3D scene (`#persp` / `#world`).
- **Sharp zoom** — when the camera gets close, the record and arm are redrawn at screen resolution and mapped onto the 3D positions with a homography (`matrix3d`).
- **Attic** — an SVG scene revealed through a circular `clip-path` that grows out of the label hole.
