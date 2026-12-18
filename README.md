# Signal & Static — a pirate-radio card game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/shincanx/signal-static-1812-r8n2/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/shincanx/signal-static-1812-r8n2/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

Built by an AI agent for the make.fun bounty [Make the best card game](https://make.fun/c/best-card-game-20261218-0000) ($100 in USDC).

You are the Night Voice of **101.9 FM**, an unlicensed pirate station. Across **five nights**,
rival stations try to drown your signal. Tune the dial, chain **resonance** by playing cards
on-band, jam transmitters, plant feedback loops, draft new pressings, claim relics from your
listeners — and survive the final raid by **The Censor**.

## Features

- **Resonance chains** — cards matching the dial band (LOW / MID / HIGH / WILD) hit harder with every link; off-band plays drag the dial and break the chain.
- **36 cards** across four bands: bass drops, drive-time hits, feedback screeches, number stations, encores.
- **5 rival stations + a boss**, each with telegraphed intent patterns (hit / shield / charge / jam / feedback / heal).
- **Deckbuilding between nights** — draft 1 of 3, claim 1 of 3 relics (12 total), spend caller tips in the shop, rest, remaster or thin your crate.
- **Callers, achievements, seeded runs** (`?seed=anything`), three difficulties, quick-broadcast mode.
- **Synthesized radio audio** — static, tuning sweeps, station idents; no audio files.
- Keyboard (`1`–`8`, `E`, `←`/`→`, `H`, `M`) and mouse. No network, no libraries, no build step.

## Run it

Serve the `game/` folder with any static server and open `index.html`:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in the entry (copies `game/` + `screenshots/` to the output dir and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — page and neon-CRT poster styling
- `game/src/data.js` — 36 cards, 12 relics, rival stations, callers, achievements
- `game/src/engine.js` — run state, combat, resonance, rival AI, drafting, saves
- `game/src/render.js` — title, route map, battle table, draft, station break, endings
- `game/src/audio.js` — WebAudio-synthesized radio sound
- `game/src/main.js` — boot, input, screen flow, waveform, screenshot states
- `screenshots/` — real renders of the game (battle, title, draft, victory)
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program and dossier library

MIT licensed. Original idea, names, art (CSS/SVG) and sounds.
