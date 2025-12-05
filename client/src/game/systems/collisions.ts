import type { Enemy, Projectile, Vec2 } from "../types";

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function circleCollision(a: Vec2, ar: number, b: Vec2, br: number): boolean {
  return distance(a, b) <= ar + br;
}

export function projectilesVsEnemies(projectiles: Projectile[], enemies: Enemy[]) {
  const hits: { projectileId: number; enemyId: number }[] = [];
  for (const proj of projectiles) {
    for (const enemy of enemies) {
      if (circleCollision(proj.pos, proj.radius, enemy.pos, enemy.radius)) {
        hits.push({ projectileId: proj.id, enemyId: enemy.id });
      }
    }
  }
  return hits;
}
