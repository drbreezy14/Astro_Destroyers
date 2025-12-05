import type { Crystal, Enemy, EnemyType, Player, Vec2, WaveDefinition } from "../types";

let nextId = 1;

export function createPlayer(): Player {
  return {
    pos: { x: 200, y: 360 },
    vel: { x: 0, y: 0 },
    speed: 260,
    radius: 16,
    health: 100,
    maxHealth: 100,
    shootCooldown: 0,
  };
}

export function createCrystal(start: Vec2): Crystal {
  return {
    pos: { ...start },
    radius: 14,
    health: 120,
    maxHealth: 120,
    state: "FOLLOWING",
  };
}

export function createEnemy(type: EnemyType, position: Vec2): Enemy {
  const base =
    type === "GRUNT"
      ? { radius: 14, speed: 95, health: 30, damagePerSecond: 12 }
      : { radius: 20, speed: 55, health: 80, damagePerSecond: 20 };

  return {
    id: nextId++,
    type,
    pos: { ...position },
    vel: { x: 0, y: 0 },
    radius: base.radius,
    speed: base.speed,
    health: base.health,
    maxHealth: base.health,
    damagePerSecond: base.damagePerSecond,
    attackCooldown: 0,
  };
}

export function createPlayerProjectile(origin: Vec2, direction: Vec2) {
  const mag = Math.hypot(direction.x, direction.y) || 1;
  const norm = { x: direction.x / mag, y: direction.y / mag };
  return {
    id: nextId++,
    pos: { ...origin },
    vel: { x: norm.x * 480, y: norm.y * 480 },
    radius: 6,
    damage: 18,
    owner: "PLAYER" as const,
    life: 2.5,
  };
}

export function createWaveDefinition(waveNumber: number): WaveDefinition {
  if (waveNumber === 1) {
    return { grunts: 5, brutes: 0 };
  }
  if (waveNumber === 2) {
    return { grunts: 8, brutes: 2 };
  }
  return { grunts: 10 + waveNumber * 2, brutes: 3 + Math.max(0, waveNumber - 3) };
}
