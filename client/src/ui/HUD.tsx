import "./hud.css";
import type { HUDState } from "../game/types";

interface HUDProps extends HUDState {}

export function HUD({ playerHealth, playerMax, crystalHealth, crystalMax, wave, totalWaves }: HUDProps) {
  const playerPct = Math.max(0, Math.min(1, playerHealth / playerMax));
  const crystalPct = Math.max(0, Math.min(1, crystalHealth / crystalMax));

  return (
    <div className="hud">
      <div className="hud-bar hud-left">
        <label>Player</label>
        <div className="bar">
          <div className="fill player" style={{ width: `${playerPct * 100}%` }} />
        </div>
        <span className="value">{Math.round(playerHealth)} / {playerMax}</span>
      </div>

      <div className="hud-bar hud-center">
        <label>Crystal Integrity</label>
        <div className="bar">
          <div className="fill crystal" style={{ width: `${crystalPct * 100}%` }} />
        </div>
        <span className="value">{Math.round(crystalHealth)} / {crystalMax}</span>
      </div>

      <div className="hud-bar hud-right">
        <label>Wave</label>
        <div className="wave-tag">Wave {wave} / {totalWaves}</div>
      </div>
    </div>
  );
}
