# AGENT SPEC – Astro Destroyers (AI-Driven Game Demo)

## 1. Mission

You are an expert full‑stack game developer and AI integrator.

Your task is to build a **playable demo** of the game **“Astro Destroyers”** as a browser-based app, plus an **AI-driven narrative system** that generates dynamic dialogues and world lore based on game events.

The implementation should be small, clean, and easy to extend.

---

## 2. High-Level Game Concept

**Title:** Astro Destroyers  
**Genre:** Top‑down escort/defense shooter with dynamic narrative  
**Core fantasy:** Lab workers and the military fight waves of alien invaders to protect a recovered alien crystal and get it safely to an extraction point.

### Story Summary (Use This as Canon Lore)

- Lab workers on Earth discover a **precious crystal** embedded in a meteor.
- The crystal is actually lost alien property from the planet **PCS‑3021**, with a hidden tracking device.
- Aliens detect its location and dispatch a **mothership** to Earth.
- The mothership appears over the city of **WestGramps** and starts deploying troops to reclaim the crystal and conquer Earth.
- Lab workers must **defend the crystal**, escort it through a war‑torn city to a **military extraction point**, and hand it off to soldiers who will transport it to a top-secret base.
- Aliens attack in **waves**, becoming progressively more dangerous.
- The game ends when:
  - **Victory:** Crystal successfully delivered to the military truck.
  - **Defeat:** Crystal health reaches 0 or the player dies.

---

## 3. Target Interface & UX

### 3.1 Platform & Architecture

- **Platform:** Web browser (desktop-first).
- **Frontend:** TypeScript + React + Vite + HTML Canvas for the game view.
- **Backend:** Node.js + Express (or Fastify) for AI narrative endpoints.
- **AI:** OpenAI (ChatGPT / GPT-4+ or similar) for narrative/dialogue generation.
- External tools (Stable Diffusion, Runway, PromptPerfect) are **not used at runtime**; they are part of the content-creation pipeline only.

### 3.2 Game View

- **Perspective:** 2D top‑down.
- **Main area:** Canvas (e.g., 1280x720) rendering:
  - Player (lead lab worker)
  - Crystal (carried or stationary)
  - Alien enemies
  - Simple city/facility background
  - Extraction point marker
- **HUD overlay:**
  - Top left: Player health bar
  - Top center: Crystal health bar
  - Top right: Current wave / total waves
  - Bottom center: Dialogue panel (AI text)

### 3.3 Screens / States

Implement at least these states:

1. **Main Menu**
   - Title: “Astro Destroyers”
   - Buttons: “Start Mission”, “How to Play”, “Credits / Lore”
2. **In‑Game**
   - Canvas with game world
   - HUD and AI dialogue panel
3. **Pause Menu**
   - Resume, Restart, Quit to Main Menu
4. **End Screen**
   - Victory: “Crystal Delivered” + AI‑generated epilogue
   - Defeat: “WestGramps Falls” + AI‑generated lament

---

## 4. Game Design Details

### 4.1 Core Loop

For the demo, implement a single mission:

1. **Mission intro**
   - Show AI‑generated briefing text.
2. **Move crystal from lab to extraction point**
   - Player can move freely.
   - The crystal either:
     - Follows the player (escort), or
     - Is picked up + carried (slows the player).
3. **Fight waves of aliens**
   - Each wave spawns enemies at the edges of the map.
   - Enemies target the crystal and/or player.
4. **Reach extraction**
   - If player brings the crystal to extraction zone while it’s still intact → victory.
   - If crystal destroyed or player dies → defeat.

### 4.2 Entities

Implement simple data-driven entities:

- **Player**
  - Position (x, y), velocity, direction
  - Health
  - Weapon (basic projectile)
- **Crystal**
  - Position (x, y)
  - Health (takes damage from enemies)
  - State: `STATIONARY` or `CARRIED`
- **Enemy (Alien)**
  - Types (for demo):
    - **Grunt:** melee, low HP, fast
    - **Brute:** slow, high HP
  - Basic AI: move toward nearest target (crystal or player)
- **Projectile**
  - Position, velocity, damage, owner (player or enemy if implemented)

### 4.3 Win / Lose Conditions

- **Victory:**
  - Crystal is within extraction zone area (e.g., rectangular region)
  - Player is alive
- **Defeat:**
  - Crystal health <= 0 OR
  - Player health <= 0

Trigger narrative events on both outcomes.

---

## 5. Tech Stack & Project Structure

### 5.1 Tools & Versions (Guidelines)

- Node.js: LTS (>= 18)
- Package manager: npm or pnpm
- Frontend:
  - Vite + React + TypeScript
- Backend:
  - Node.js + Express
  - `openai` (or relevant SDK) for narrative

### 5.2 Directory Layout

Use a monorepo-style structure:

```txt
astro-destroyers/
  AGENT.md
  package.json
  /client
    package.json
    index.html
    vite.config.ts
    /src
      main.tsx
      App.tsx
      /game
        engine.ts
        loop.ts
        types.ts
        entities/
        systems/
      /ui
        HUD.tsx
        DialoguePanel.tsx
        MainMenu.tsx
        EndScreen.tsx
      /narrative
        NarrativeEventBus.ts
        NarrativeTypes.ts
        NarrativeConfig.ts
  /server
    package.json
    src/
      index.ts
      routes/
        dialogue.ts
      narrative/
        systemPrompt.ts
        eventTemplates.ts
      config/
        openaiClient.ts
  README.md
```

---

## 6. Implementation Plan – Step by Step

Follow these steps in order. If something is ambiguous, choose a reasonable default and document it in comments.

### Step 1 – Initialize Repository

1. Create root `package.json` with workspace support or just treat `/client` and `/server` separately.
2. Initialize `/client` with Vite React TypeScript template.
3. Initialize `/server` with a minimal Node/Express TypeScript setup.

### Step 2 – Basic Frontend Shell

1. Implement `App.tsx` with simple routing between:
   - Main menu
   - Game screen
   - End screen
2. Create placeholder UI components:
   - `MainMenu.tsx`
   - `GameScreen.tsx`
   - `EndScreen.tsx`
3. Confirm that navigation between states works with dummy buttons.

### Step 3 – Canvas & Game Loop

1. In `GameScreen.tsx`, create a `<canvas>` element with fixed logical resolution (e.g., 1280x720).
2. Implement `engine.ts` to:
   - Initialize game state (player, crystal, waves).
   - Provide `update(dt)` and `render(ctx)` functions.
3. Implement a simple game loop (`loop.ts`) using `requestAnimationFrame`:
   - Calculate `dt`
   - Call `update(dt)`
   - Clear canvas and call `render(ctx)`

### Step 4 – Player Movement & Shooting

1. Add keyboard input handling:
   - `W/A/S/D` or arrows for movement.
2. Add mouse input (or space bar) to shoot:
   - Generate projectiles in the facing direction or toward mouse position.
3. Render the player as a simple shape (e.g., rectangle or triangle) for now.

### Step 5 – Crystal, Enemies, Waves

1. Implement the **crystal** entity:
   - Position near player at start.
   - Health bar displayed in HUD.
   - For demo: crystal follows the player at a slight delay (simple easing toward player position).
2. Implement **enemy** entities:
   - Spawn from the edges of the map.
   - Move toward crystal or player (simple homing behavior).
3. Implement **waves**:
   - Define a small config:
     - Wave 1: 5 grunts
     - Wave 2: 8 grunts, 2 brutes
     - Wave 3+: scale up slightly
   - Trigger next wave after current enemies are cleared or after a timer.
4. Handle collisions:
   - Projectiles vs. enemies (deal damage, kill if <=0)
   - Enemies vs. crystal (deal periodic damage)
   - Enemies vs. player (deal periodic damage)

### Step 6 – Win/Lose Logic & End Screens

1. Define an **extraction zone**:
   - A rectangle at one end of the map.
2. Implement check:
   - If crystal’s position lies inside zone and no blocking enemies nearby → victory.
3. Implement player / crystal death checks → defeat.
4. On win or lose:
   - Pause game loop.
   - Navigate to `EndScreen` while passing result (`"VICTORY"` or `"DEFEAT"`) and a short summary payload (waves survived, time played, etc.)

---

## 7. AI-Driven Narrative System

The key objective is to integrate ChatGPT-like narrative into the game.

### 7.1 Overview

- A **Narrative Event Bus** on the client sends structured game events to the backend.
- The backend calls the OpenAI API with a well-defined **system prompt** and event details.
- The backend returns a short text snippet representing:
  - Radio chatter from lab workers
  - Military communication
  - Alien taunts
  - Lore drops

### 7.2 Events to Support (Minimum)

Implement at least the following narrative events:

- `MISSION_INTRO`
- `WAVE_STARTED`
- `WAVE_COMPLETED`
- `PLAYER_LOW_HEALTH`
- `CRYSTAL_LOW_HEALTH`
- `CRYSTAL_DELIVERED`
- `GAME_OVER`

### 7.3 Client-Side Narrative Module

In `/client/src/narrative`:

1. Define types:

```ts
// NarrativeTypes.ts
export type NarrativeEventType =
  | 'MISSION_INTRO'
  | 'WAVE_STARTED'
  | 'WAVE_COMPLETED'
  | 'PLAYER_LOW_HEALTH'
  | 'CRYSTAL_LOW_HEALTH'
  | 'CRYSTAL_DELIVERED'
  | 'GAME_OVER';

export interface NarrativeEventPayload {
  type: NarrativeEventType;
  wave?: number;
  playerHealth?: number;
  crystalHealth?: number;
  result?: 'VICTORY' | 'DEFEAT';
  timestamp: number;
}
```

2. Implement `NarrativeEventBus.ts`:
   - Function `emitNarrativeEvent(payload: NarrativeEventPayload)`:
     - Throttles excessive calls (e.g., don’t spam low-health messages every frame).
     - Sends POST request to `/api/dialogue` on the backend.
   - Receives response `{ speaker: string; text: string }`.

3. Integrate with the game:
   - When game starts: `MISSION_INTRO`
   - On each wave start: `WAVE_STARTED`
   - On wave completion: `WAVE_COMPLETED`
   - When health thresholds crossed: `PLAYER_LOW_HEALTH` / `CRYSTAL_LOW_HEALTH`
   - On victory/defeat: `CRYSTAL_DELIVERED` or `GAME_OVER`

4. Display responses in `DialoguePanel.tsx`:
   - Show last 3-5 messages with speaker tag.
   - Auto-fade older text.

### 7.4 Backend Narrative Endpoint

In `/server/src/routes/dialogue.ts`:

1. Implement POST `/api/dialogue`:
   - Request body: `NarrativeEventPayload`.
   - Build a prompt for OpenAI:
     - Use a fixed **system prompt** (see below).
     - Use an event-specific template.
2. Call OpenAI ChatCompletion (or similar).
3. Return a JSON response:

```json
{
  "speaker": "Lead Lab Worker",
  "text": "Keep moving! WestGramps is counting on us!"
}
```

#### System Prompt (Example)

Create `/server/src/narrative/systemPrompt.ts` with a string similar to:

> You are the narrative AI for the top-down shooter game "Astro Destroyers".  
> The game’s setting: lab workers on Earth discovered a powerful crystal in a meteor.  
> The crystal belongs to aliens from PCS-3021, who now attack the city of WestGramps with a mothership and ground troops.  
> The players are lab workers escorting the crystal to a military extraction point.  
> 
> Your job is to produce short, punchy lines of in-world dialogue and narration (1–3 sentences).  
> Use an urgent, cinematic tone.  
> Respond ONLY with the line of dialogue or narration. Do not explain yourself.

#### Event Templates (Example)

In `/server/src/narrative/eventTemplates.ts`, define functions that convert `NarrativeEventPayload` to the `user` message content, e.g.:

- For `MISSION_INTRO`:

> Event: MISSION_INTRO  
> Context: The mission is starting. Brief the player on protecting the crystal and reaching the extraction point in WestGramps.

- For `WAVE_STARTED`:

> Event: WAVE_STARTED  
> Wave number: {{wave}}  
> Context: New alien wave drops from the mothership above WestGramps. Hype up the tension.

Use straightforward string templates.

---

## 8. Asset Integration (Optional / Stretch)

For the initial demo:

- Use simple vector shapes or colored rectangles for player, enemies, crystal.
- Provide hooks to later swap in:
  - Stable Diffusion-generated sprites/backgrounds.
  - Runway-generated intro/ending videos (triggered before/after the mission).
- Document in comments where to plug in real assets.

---

## 9. Prompt Refinement (Optional)

Include a comment block in `systemPrompt.ts` describing how to improve prompts using PromptPerfect or manual tweaking, e.g.:

- Make personalities distinct:
  - Lab workers: anxious but determined.
  - Military: calm, tactical.
  - Aliens: arrogant, otherworldly.

---

## 10. Non-Functional Requirements

- Code should be:
  - Modular and readable.
  - Typed with TypeScript on both client and server.
- UI should be:
  - Minimal but clear.
  - Responsive enough to work on different desktop resolutions (use CSS scaling if needed).
- Handle error cases:
  - If AI API call fails, show a fallback line of dialogue (hard-coded).

---

## 11. Testing & Acceptance Criteria

The demo is considered **complete** when the following are true:

1. The game runs in a browser via `npm run dev` (or equivalent) in `/client`.
2. The server runs via `npm run dev` (or equivalent) in `/server` and responds to `POST /api/dialogue`.
3. Player can:
   - Move around.
   - Shoot enemies.
4. Crystal:
   - Has visible health.
   - Takes damage from enemies.
   - Moves with or follows the player.
5. Waves:
   - At least 3 waves spawn sequentially.
   - Wave count is displayed.
6. Victory condition:
   - Bringing the crystal to extraction zone triggers a **victory screen**.
7. Defeat condition:
   - Player or crystal death triggers a **defeat screen**.
8. AI Narrative:
   - At least 4 event types (intro, wave start, low health, finish) invoke the narrative API.
   - Dialogue shows in the UI and feels thematically consistent.
9. Code quality:
   - No TypeScript errors.
   - Basic lint script passes if configured.

Document any known limitations in `README.md`.

---

## 12. How to Run (for Humans)

Document in `README.md` roughly:

```bash
# In /server
npm install
npm run dev   # or npm run start:dev

# In /client
npm install
npm run dev   # open the printed localhost URL
```

Include environment variable instructions (e.g., `OPENAI_API_KEY`) for AI features. Provide a way to disable AI (development mode) and use hard-coded sample lines instead.

---

End of AGENT spec.
