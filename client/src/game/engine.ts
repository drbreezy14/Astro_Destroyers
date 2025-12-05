import { createCrystal, createEnemy, createPlayer, createPlayerProjectile, createWaveDefinition } from "./entities/factory";
import { GameLoop } from "./loop";
import { circleCollision, distance, projectilesVsEnemies } from "./systems/collisions";
import type {
  Crystal,
  Enemy,
  ExtractionZone,
  GameCallbacks,
  GameController,
  GameResult,
  GameStats,
  HUDState,
  InputState,
  NarrativeEventPayload,
  Player,
  Projectile,
  WaveDefinition,
} from "./types";

interface EngineState {
  player: Player;
  crystal: Crystal;
  enemies: Enemy[];
  projectiles: Projectile[];
  waveNumber: number;
  totalWaves: number;
  waveActive: boolean;
  nextWaveTimer: number;
  extraction: ExtractionZone;
  stats: GameStats;
  width: number;
  height: number;
  ended: boolean;
  wavesComplete: boolean;
}

interface EngineOptions extends GameCallbacks {
  canvas: HTMLCanvasElement;
}

const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 720;

export function createGameEngine(options: EngineOptions): GameController {
  const renderContext = options.canvas.getContext("2d");
  if (!renderContext) {
    throw new Error("Canvas rendering context not available");
  }
  const ctx = renderContext;

  options.canvas.width = WORLD_WIDTH;
  options.canvas.height = WORLD_HEIGHT;

  let state = buildInitialState();
  let loop = new GameLoop(update, render);
  let input: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    shooting: false,
    mouse: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 },
  };
  let hudTimer = 0;
  let lastLowHealthNarrative = {
    player: 0,
    crystal: 0,
  };
  let running = false;

  const listeners = createInputListeners(options.canvas, input);

  function buildInitialState(): EngineState {
    const player = createPlayer();
    const crystal = createCrystal({ x: player.pos.x + 40, y: player.pos.y });
    const totalWaves = 3;
    const extraction: ExtractionZone = {
      x: WORLD_WIDTH - 220,
      y: WORLD_HEIGHT / 2 - 100,
      width: 180,
      height: 200,
    };

    return {
      player,
      crystal,
      enemies: [],
      projectiles: [],
      waveNumber: 0,
      totalWaves,
      waveActive: false,
      nextWaveTimer: 1.2,
      extraction,
      stats: { wavesCleared: 0, elapsed: 0 },
      width: WORLD_WIDTH,
      height: WORLD_HEIGHT,
      ended: false,
      wavesComplete: false,
    };
  }

  function start() {
    state = buildInitialState();
    running = true;
    loop = new GameLoop(update, render);
    hudTimer = 0.25;
    updateHud(0);
    loop.start();
    options.onNarrativeEvent({
      type: "MISSION_INTRO",
      timestamp: Date.now(),
    } satisfies NarrativeEventPayload);
  }

  function pause() {
    running = false;
    loop.stop();
  }

  function resume() {
    if (state.ended) return;
    if (running) return;
    running = true;
    loop.start();
  }

  function stop() {
    running = false;
    loop.stop();
  }

  function destroy() {
    stop();
    listeners.cleanup();
  }

  function spawnWave(waveNumber: number) {
    const config: WaveDefinition = createWaveDefinition(waveNumber);
    const newEnemies: Enemy[] = [];
    const spawnFromEdge = () => {
      const edge = Math.floor(Math.random() * 4);
      switch (edge) {
        case 0:
          return { x: Math.random() * state.width, y: -20 };
        case 1:
          return { x: Math.random() * state.width, y: state.height + 20 };
        case 2:
          return { x: -20, y: Math.random() * state.height };
        default:
          return { x: state.width + 20, y: Math.random() * state.height };
      }
    };

    for (let i = 0; i < config.grunts; i++) {
      newEnemies.push(createEnemy("GRUNT", spawnFromEdge()));
    }
    for (let i = 0; i < config.brutes; i++) {
      newEnemies.push(createEnemy("BRUTE", spawnFromEdge()));
    }

    state.enemies.push(...newEnemies);
    state.waveActive = true;
    options.onNarrativeEvent({
      type: "WAVE_STARTED",
      wave: waveNumber,
      timestamp: Date.now(),
    });
  }

  function checkWinLose() {
    if (state.ended) return;

    if (state.player.health <= 0 || state.crystal.health <= 0) {
      options.onNarrativeEvent({
        type: "GAME_OVER",
        result: "DEFEAT",
        timestamp: Date.now(),
      });
      finish("DEFEAT");
      return;
    }

    if (
      state.wavesComplete &&
      state.enemies.length === 0 &&
      pointInExtraction(state.crystal.pos.x, state.crystal.pos.y, state.extraction)
    ) {
      options.onNarrativeEvent({
        type: "CRYSTAL_DELIVERED",
        timestamp: Date.now(),
      });
      options.onNarrativeEvent({
        type: "GAME_OVER",
        result: "VICTORY",
        timestamp: Date.now(),
      });
      finish("VICTORY");
    }
  }

  function finish(result: GameResult) {
    if (state.ended) return;
    state.ended = true;
    running = false;
    loop.stop();
    options.onGameOver(result, { ...state.stats });
  }

  function updateHud(dt: number) {
    hudTimer += dt;
    if (hudTimer < 0.25) return;
    hudTimer = 0;
    const hud: HUDState = {
      playerHealth: Math.max(0, state.player.health),
      playerMax: state.player.maxHealth,
      crystalHealth: Math.max(0, state.crystal.health),
      crystalMax: state.crystal.maxHealth,
      wave: state.waveNumber,
      totalWaves: state.totalWaves,
    };
    options.onHudUpdate(hud);
  }

  function update(dt: number) {
    if (!running || state.ended) return;

    state.stats.elapsed += dt;
    handleInput(dt);
    updateProjectiles(dt);
    updateEnemies(dt);
    updateCrystal(dt);
    handleWaves(dt);
    checkLowHealthNarrative();
    checkWinLose();
    updateHud(dt);
  }

  function handleInput(dt: number) {
    const move = { x: 0, y: 0 };
    if (input.up) move.y -= 1;
    if (input.down) move.y += 1;
    if (input.left) move.x -= 1;
    if (input.right) move.x += 1;

    const magnitude = Math.hypot(move.x, move.y) || 1;
    move.x /= magnitude;
    move.y /= magnitude;

    state.player.vel.x = move.x * state.player.speed;
    state.player.vel.y = move.y * state.player.speed;

    state.player.pos.x += state.player.vel.x * dt;
    state.player.pos.y += state.player.vel.y * dt;
    clampToWorld(state.player.pos, state.player.radius, state.width, state.height);

    state.player.shootCooldown -= dt;
    if (input.shooting && state.player.shootCooldown <= 0) {
      const proj = createPlayerProjectile(state.player.pos, {
        x: input.mouse.x - state.player.pos.x,
        y: input.mouse.y - state.player.pos.y,
      });
      state.projectiles.push(proj);
      state.player.shootCooldown = 0.22;
    }
  }

  function updateCrystal(dt: number) {
    // Crystal eases toward player but lags to feel escorted.
    const followSpeed = 2.2;
    state.crystal.pos.x += (state.player.pos.x - state.crystal.pos.x) * dt * followSpeed;
    state.crystal.pos.y += (state.player.pos.y - state.crystal.pos.y) * dt * followSpeed;
  }

  function updateProjectiles(dt: number) {
    for (const proj of state.projectiles) {
      proj.pos.x += proj.vel.x * dt;
      proj.pos.y += proj.vel.y * dt;
      proj.life -= dt;
    }

    const hits = projectilesVsEnemies(state.projectiles, state.enemies);
    const hitEnemyIds = new Set<number>();
    const hitProjectileIds = new Set<number>();

    for (const hit of hits) {
      hitProjectileIds.add(hit.projectileId);
      hitEnemyIds.add(hit.enemyId);
    }

    state.enemies = state.enemies
      .map((enemy) => {
        if (hitEnemyIds.has(enemy.id)) {
          const incomingHits = hits.filter((h) => h.enemyId === enemy.id);
          const damage = incomingHits.length * 18;
          return { ...enemy, health: enemy.health - damage };
        }
        return enemy;
      })
      .filter((enemy) => enemy.health > 0);

    state.projectiles = state.projectiles.filter(
      (proj) =>
        proj.life > 0 &&
        !hitProjectileIds.has(proj.id) &&
        proj.pos.x > -50 &&
        proj.pos.x < state.width + 50 &&
        proj.pos.y > -50 &&
        proj.pos.y < state.height + 50
    );
  }

  function updateEnemies(dt: number) {
    for (const enemy of state.enemies) {
      const distToCrystal = distance(enemy.pos, state.crystal.pos);
      const distToPlayer = distance(enemy.pos, state.player.pos);
      const target = distToCrystal <= distToPlayer ? state.crystal : state.player;
      const dir = {
        x: target.pos.x - enemy.pos.x,
        y: target.pos.y - enemy.pos.y,
      };
      const mag = Math.hypot(dir.x, dir.y) || 1;
      dir.x /= mag;
      dir.y /= mag;

      enemy.vel.x = dir.x * enemy.speed;
      enemy.vel.y = dir.y * enemy.speed;
      enemy.pos.x += enemy.vel.x * dt;
      enemy.pos.y += enemy.vel.y * dt;

      if (circleCollision(enemy.pos, enemy.radius, target.pos, target.radius + 2)) {
        const damage = enemy.damagePerSecond * dt;
        if (target === state.player) {
          state.player.health -= damage;
        } else {
          state.crystal.health -= damage;
        }
      }
    }
  }

  function handleWaves(dt: number) {
    if (!state.waveActive && state.waveNumber >= state.totalWaves) {
      state.wavesComplete = true;
    }

    if (!state.waveActive && state.waveNumber < state.totalWaves) {
      state.nextWaveTimer -= dt;
      if (state.nextWaveTimer <= 0) {
        state.waveNumber += 1;
        spawnWave(state.waveNumber);
      }
    }

    if (state.waveActive && state.enemies.length === 0) {
      state.waveActive = false;
      state.stats.wavesCleared = state.waveNumber;
      options.onNarrativeEvent({
        type: "WAVE_COMPLETED",
        wave: state.waveNumber,
        timestamp: Date.now(),
      });
      state.nextWaveTimer = 2.2;
    }
  }

  function checkLowHealthNarrative() {
    const now = performance.now();
    if (state.player.health / state.player.maxHealth <= 0.35 && now - lastLowHealthNarrative.player > 8000) {
      options.onNarrativeEvent({
        type: "PLAYER_LOW_HEALTH",
        playerHealth: Math.round(state.player.health),
        timestamp: Date.now(),
      });
      lastLowHealthNarrative.player = now;
    }

    if (
      state.crystal.health / state.crystal.maxHealth <= 0.35 &&
      now - lastLowHealthNarrative.crystal > 8000
    ) {
      options.onNarrativeEvent({
        type: "CRYSTAL_LOW_HEALTH",
        crystalHealth: Math.round(state.crystal.health),
        timestamp: Date.now(),
      });
      lastLowHealthNarrative.crystal = now;
    }
  }

  function render() {
    ctx.clearRect(0, 0, state.width, state.height);
    drawBackground(ctx, state.width, state.height);
    drawExtraction(ctx, state.extraction);
    drawCrystal(ctx, state.crystal);
    drawPlayer(ctx, state.player, input.mouse);
    drawEnemies(ctx, state.enemies);
    drawProjectiles(ctx, state.projectiles);
    drawObjectiveHint(ctx, state);
  }

  function pointInExtraction(x: number, y: number, zone: ExtractionZone) {
    return x >= zone.x && x <= zone.x + zone.width && y >= zone.y && y <= zone.y + zone.height;
  }

  return {
    start,
    pause,
    resume,
    stop,
    destroy,
  };
}

function clampToWorld(pos: { x: number; y: number }, radius: number, width: number, height: number) {
  pos.x = Math.min(Math.max(pos.x, radius), width - radius);
  pos.y = Math.min(Math.max(pos.y, radius), height - radius);
}

function createInputListeners(canvas: HTMLCanvasElement, input: InputState) {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (["w", "ArrowUp"].includes(e.key)) input.up = true;
    if (["s", "ArrowDown"].includes(e.key)) input.down = true;
    if (["a", "ArrowLeft"].includes(e.key)) input.left = true;
    if (["d", "ArrowRight"].includes(e.key)) input.right = true;
    if (e.key === " ") input.shooting = true;
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    if (["w", "ArrowUp"].includes(e.key)) input.up = false;
    if (["s", "ArrowDown"].includes(e.key)) input.down = false;
    if (["a", "ArrowLeft"].includes(e.key)) input.left = false;
    if (["d", "ArrowRight"].includes(e.key)) input.right = false;
    if (e.key === " ") input.shooting = false;
  };
  const handleMouseMove = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse = { x: (e.clientX - rect.left), y: (e.clientY - rect.top) };
  };
  const handleMouseDown = () => {
    input.shooting = true;
  };
  const handleMouseUp = () => {
    input.shooting = false;
  };

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  canvas.addEventListener("mousemove", handleMouseMove);
  canvas.addEventListener("mousedown", handleMouseDown);
  window.addEventListener("mouseup", handleMouseUp);

  return {
    cleanup() {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    },
  };
}

function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0b111b");
  gradient.addColorStop(1, "#0f1626");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawExtraction(ctx: CanvasRenderingContext2D, zone: ExtractionZone) {
  ctx.save();
  ctx.fillStyle = "rgba(81, 255, 170, 0.1)";
  ctx.strokeStyle = "rgba(81, 255, 170, 0.7)";
  ctx.lineWidth = 3;
  roundedRectPath(ctx, zone.x, zone.y, zone.width, zone.height, 12);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = "rgba(81,255,170,0.5)";
  ctx.strokeRect(zone.x + 12, zone.y + 12, zone.width - 24, zone.height - 24);
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, target: { x: number; y: number }) {
  ctx.save();
  const angle = Math.atan2(target.y - player.pos.y, target.x - player.pos.x);
  ctx.translate(player.pos.x, player.pos.y);
  ctx.rotate(angle);

  ctx.fillStyle = "#56c7ff";
  ctx.beginPath();
  ctx.moveTo(player.radius + 6, 0);
  ctx.lineTo(-player.radius, -player.radius);
  ctx.lineTo(-player.radius, player.radius);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Shield aura
  ctx.strokeStyle = "rgba(86,199,255,0.35)";
  ctx.beginPath();
  ctx.arc(player.pos.x, player.pos.y, player.radius + 6, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCrystal(ctx: CanvasRenderingContext2D, crystal: Crystal) {
  ctx.save();
  ctx.translate(crystal.pos.x, crystal.pos.y);
  ctx.fillStyle = "#ff9cf6";
  ctx.strokeStyle = "#fce4ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const sides = 6;
  for (let i = 0; i < sides; i++) {
    const theta = (i / sides) * Math.PI * 2;
    const x = Math.cos(theta) * crystal.radius;
    const y = Math.sin(theta) * crystal.radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawEnemies(ctx: CanvasRenderingContext2D, enemies: Enemy[]) {
  for (const enemy of enemies) {
    ctx.save();
    ctx.translate(enemy.pos.x, enemy.pos.y);
    ctx.fillStyle = enemy.type === "GRUNT" ? "#ff6b6b" : "#ffb347";
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

function drawProjectiles(ctx: CanvasRenderingContext2D, projectiles: Projectile[]) {
  ctx.fillStyle = "#9ae6ff";
  for (const proj of projectiles) {
    ctx.beginPath();
    ctx.arc(proj.pos.x, proj.pos.y, proj.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawObjectiveHint(ctx: CanvasRenderingContext2D, state: EngineState) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "16px 'Chakra Petch', sans-serif";
  const text =
    state.waveNumber >= state.totalWaves
      ? "Escort the crystal into the extraction zone to complete the mission."
      : "Survive the waves and move toward the extraction zone.";
  ctx.fillText(text, 24, state.height - 30);
  ctx.restore();
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
