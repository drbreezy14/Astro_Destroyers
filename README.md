# Astro Destroyers – Playable Demo

A small, browser-based top-down escort/defense shooter with AI-driven radio chatter. Defend a stolen alien crystal through the city of WestGramps, survive incoming waves, and deliver it to the extraction zone.

## Quick Start

```bash
# install deps
npm install          # root (installs workspaces)
npm --prefix client install
npm --prefix server install

# run backend (no API keys required)
cd server
npm run dev   # uses port 4000 by default

# run frontend
cd ../client
npm run dev                           # Vite dev server (proxy /api -> 4000)
```

Production builds:

```bash
npm run build           # builds client + server
npm --prefix server run start   # after build, runs compiled server
```

## Controls
- Move: `W/A/S/D` or Arrow Keys
- Shoot: Hold Left Mouse or Space
- Pause: `Esc`
- Objective: Keep the crystal alive, survive waves, and escort it into the green extraction zone.

## AI Narrative (offline)
- Endpoint: `POST /api/dialogue`
- Generates lines locally with a lightweight templated generator—no OpenAI key or network access needed.
- Responses vary per event (intro, waves, low-health, victory/defeat) and mirror the WestGramps scenario.

## Project Layout
```
client/   # Vite + React + TypeScript (canvas game, HUD, dialogue UI)
server/   # Express + TypeScript (narrative endpoint + prompt templates)
AGENT.md  # original task brief
```

## Known Limitations
- Visuals use vector shapes/placeholders (no sprites/audio yet).
- Enemy AI is simple homing; friendly fire and obstacles are not implemented.
- Narrative events are throttled and single-threaded per mission; persistence is not included.
- Victory requires clearing all configured waves before bringing the crystal into extraction.
