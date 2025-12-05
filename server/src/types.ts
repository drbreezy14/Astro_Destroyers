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
  result?: "VICTORY" | "DEFEAT";
  timestamp: number;
}
