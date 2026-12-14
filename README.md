# Vinyl, on scroll

A scroll-driven story about a vinyl record, in 3D built from plain DOM and SVG.

Live at https://doradua.github.io/vinyl-scroll

As you scroll:

1. The beige **Vinyl** sleeve turns to show the back (Melody 1–8).
2. The record slides out and lands on the turntable.
3. The tonearm swings over, lowers the needle into the first groove and the record **starts spinning**.
4. The deck is yours: **Play / Pause**, **33⅓ / 45**, or drag the arm yourself.
5. Keep scrolling and the camera dives through the label hole into an attic where the instruments play on their own.
6. After a few seconds, **Start over** takes you straight back to the beginning.

Small handling sounds (the record leaving the sleeve, landing on the spindle, the needle touching the groove) are synthesised with the Web Audio API. Browsers only allow sound after the first click, tap or key press, so they stay silent until then.

Everything is a function of scroll progress, so scrolling back up plays the story in reverse. The page respects `prefers-reduced-motion`.

## Built with

- Next.js (static export) and TypeScript
- React for the scene's markup; no other libraries
- Hosted on GitHub Pages

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000/vinyl-scroll

`npm run build` writes the static site to `out/`. To build it for the site root instead of `/vinyl-scroll`, run `BASE_PATH= npm run build`.

## Structure

- `app/page.tsx` puts the scene together; `app/globals.css` holds the stage, sleeve, turntable and attic styles.
- `components/` draws the scene once, as server-rendered markup:
  - `Sleeve`: the album sleeve, front and back.
  - `Record` and `RecordFace`: the record. The grooves stay still and only the label turns.
  - `Turntable` and `Tonearm`: the deck, the controls and the arm.
  - `CloseUp`: flat copies of the record and arm, used when the camera gets close.
  - `Captions`, `TopBar`, `Attic`, `StartOver`.
  - `StoryEngine`: the one client component; it starts the engine.
- `lib/engine.ts` runs everything that moves from a single `requestAnimationFrame` loop, writing styles straight to the DOM. Elements it drives are tagged `data-r="…"`. Nothing moves through React state, so the page never re-renders while it animates.
- `lib/geometry.ts` holds the timeline, the record and arm geometry, and the homography that keeps close-ups sharp (`matrix3d`).
- `lib/sfx.ts` synthesises the sounds.

## Deploy

Pushing to `main` builds and publishes the site with GitHub Actions (`.github/workflows/deploy.yml`). In the repository's Settings → Pages, set the source to **GitHub Actions**.
