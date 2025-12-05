export type GameResult = "VICTORY" | "DEFEAT";

export type EnemyType = "GRUNT" | "BRUTE";

export interface Vec2 {
  x: number;
  y: number;
}

export interface Player {
  pos: Vec2;
  vel: Vec2;
  speed: number;
  radius: number;
  health: number;
  maxHealth: number;
  shootCooldown: number;
}

export interface Crystal {
  pos: Vec2;
  radius: number;
  health: number;
  maxHealth: number;
  state: "FOLLOWING" | "CARRIED";
}

export interface Enemy {
  id: number;
  type: EnemyType;
  pos: Vec2;
  vel: Vec2;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  damagePerSecond: number;
  attackCooldown: number;
}

export interface Projectile {
  id: number;
  pos: Vec2;
  vel: Vec2;
  radius: number;
  damage: number;
  owner: "PLAYER";
  life: number;
}

export interface ExtractionZone {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WaveDefinition {
  grunts: number;
  brutes: number;
}

export interface GameStats {
  wavesCleared: number;
  elapsed: number;
}

export interface HUDState {
  playerHealth: number;
  playerMax: number;
  crystalHealth: number;
  crystalMax: number;
  wave: number;
  totalWaves: number;
}

export interface NarrativeMessage {
  speaker: string;
  text: string;
  id: string;
}

export type NarrativeEventType =
  | "MISSION_INTRO"
  | "WAVE_STARTED"
  | "WAVE_COMPLETED"
  | "PLAYER_LOW_HEALTH"
  | "CRYSTAL_LOW_HEALTH"
  | "CRYSTAL_DELIVERED"
  | "GAME_OVER";

export interface NarrativeEventPayload {
  type: NarrativeEventType;
  wave?: number;
  playerHealth?: number;
  crystalHealth?: number;
  result?: GameResult;
  timestamp: number;
}

export interface GameCallbacks {
  onNarrativeEvent: (payload: NarrativeEventPayload) => void;
  onGameOver: (result: GameResult, stats: GameStats) => void;
  onHudUpdate: (hud: HUDState) => void;
}

export interface GameController {
  start(): void;
  pause(): void;
  resume(): void;
  stop(): void;
  destroy(): void;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  shooting: boolean;
  mouse: Vec2;
}
