# Vishwajeet Borade — Interactive 2D Pixel House Portfolio

An interactive 2D pixel-game portfolio where visitors arrive outside a Stardew/Eastward-inspired cottage with true **Day / Dusk / Night** lighting variants, click the **`WELCOME`** doormat to swing open the front door into the Living Room foyer, and explore six mounted-plaque rooms plus unique garden experiences.

## Highlights

- **Bespoke illustrated Day / Dusk / Night scenes:** Static ES-imported, content-hashed `1280×720` WebP artworks (`src/assets/scenes/`) where skies, sun/crescent moon, window reflections, cottage sconces, oak lanterns, path bollards, and treehouse lamps all switch together cleanly.
- **Unique outer garden (zero duplicated house rooms):**
  - **Oak Rope Swing (Music):** Physics-driven damped pendulum tied beside the oak trunk with lighting-matched palettes; opens the **Oak Swing Jukebox** (pauses hallway ambient chords automatically so audio never clashes).
  - **Pine Treehouse (`Mini Chess` & Secret Shelf):** Walk to the rope ladder base, climb **up** with the back-view backpack sprite, play carved **5×5 Gardner Mini Chess** against an alpha-beta Minimax AI (`Easy` / `Medium` / `Hard`, legal-move dots, capture rings, auto Queen promotion, Undo, W/L/D record), or open the **Secrets** tab tracking **7 garden Easter eggs**.
  - **7 discoverable Easter eggs:** Oak Swing song, **Loft Chess Master** (checkmate the AI), watering the flowerbed `3×` (Golden Pixel Sunflower), cedar-fence robin `3×`, Night blinking wishing star, brick chimney `3×`, and Konami code rainbow fireflies.
  - **Garden Mailbox:** Rotating one-line developer notes (`Garden Notes (Postcard)`).
- **6 interactive rooms inside:**
  - **Living Room (`#about`):** Bio, education, snapshot stats, foyer exit door, and a sleeping tabby cat clear of the entry spawn point.
  - **Dev Studio (`#projects`):** Retro **StudioOS Projects Monitor** on the dual monitors (desktop app icons for all 8 projects, in-monitor app windows, screenshots & zoom lightbox, `Private Repo` badges), **Notes & Thoughts** walnut-framed corkboard with large pushpin sticky notes & full reader modal, and **Sponsor My Coffee** modal on the steaming espresso cup (plus the filterable `Projects` drawer via plaque/top bar).
  - **Workshop (`#opensource`):** Chalkboard 18×7 contribution heatmap synced live from GitHub (honestly reports `OFFLINE` when unreachable — never simulated), avatar, curated contributions, primary languages, recent repos, and public activity.
  - **Library (`#skills`):** Categorized stack (`Neural Networks`, `Deep Learning`, `PyTorch`, `FastAPI`, etc.) plus IBM & NVIDIA certifications.
  - **Gallery (`#experience`):** **3 individual clickable framed paintings** (`Flow Research Fellow`, `Nexus Creator`, `MIT & Hackathons`) opening a brass-lit museum frame viewer with `Prev`/`Next` cycling & full timeline link, plus the sparkling 3rd-place trophy and `EXPERIENCE` plaque.
  - **Front Porch (`#contact`):** Copy email, GitHub & X (`@25_Lucifer9`) links, downloadable PDF resume (`public/Vishwajeet_Borade_Resume.pdf`), interactive **porch bicycle** (rings bell + backend/AI tip), inline validation, `mailto:` launcher, and `Copy draft`.
- **Real-time WebGL shader pipeline (`FX` controls):** 3-layer composited renderer (`worldCanvas` → WebGL1 GLSL pass → crisp UI plaque/text overlay) with **procedural fBm noise**, Sobel **normal mapping** + live cursor lantern, material-aware **roughness map**, multi-scale **ambient occlusion**, **soft directional shadows**, **planar reflections** (dewy garden path / polished hardwood), **Fresnel rim light**, **volumetric fog** & diagonal shafts, and **ACES Filmic tone mapping** (with `Raw` / `Balanced` / `Cinematic` presets, per-effect sliders, and automatic 2D fallback).
- **Resilience, audio & polish:** Cozy 74 BPM Web Audio lofi groove that auto-starts when entering the house (unless muted), crisp wooden per-move SFX in Mini Chess (honoring manual mute), `1.38×` outlined pixel hero sprite with back-view stair/ladder climbing, URL hash deep-linking with Back/Forward support, focus-trapped accessible drawers, `prefers-reduced-motion`, `ErrorBoundary` + `lazyWithRetry` stale-chunk auto-reload, canonical/OG metadata configured for **`runson.dev`**, subtle outside `Projects` + `Resume` shortcuts for fast recruiter scanning, and **20 Vitest unit tests**.

## Development

```bash
cd D:\portfolio
npm install
npm run dev
```

Verify & build:

```bash
npm test
npm run build
npm run preview
```

Content lives cleanly in:
- `src/data/portfolio.ts` — profile, projects, freelance, open-source, skills, experience
- `src/data/notes.ts` — Dev Studio corkboard sticky notes
- `src/data/music.ts` — Oak Swing Jukebox playlist (3 real MP3 tracks under `public/music/`)
- `src/data/easterEggs.ts` — discoverable garden & house secrets
