import "./end.css";
import type { GameResult, GameStats, NarrativeMessage } from "../game/types";

interface EndScreenProps {
  result: GameResult;
  stats: GameStats;
  epilogue?: NarrativeMessage | null;
  onRestart: () => void;
  onMenu: () => void;
}

export function EndScreen({ result, stats, epilogue, onRestart, onMenu }: EndScreenProps) {
  const victory = result === "VICTORY";
  const headline = victory ? "Crystal Delivered" : "WestGramps Falls";
  const subtitle = victory ? "Extraction secured. The convoy rolls out." : "Mothership closes in. The city goes silent.";

  return (
    <div className="end-screen">
      <div className="end-card">
        <p className="eyebrow">Mission {victory ? "Complete" : "Failed"}</p>
        <h1 className={victory ? "victory" : "defeat"}>{headline}</h1>
        <p className="subtitle">{subtitle}</p>
        <div className="stat-row">
          <div className="stat">
            <span className="label">Waves Cleared</span>
            <span className="value">{stats.wavesCleared}</span>
          </div>
          <div className="stat">
            <span className="label">Time Alive</span>
            <span className="value">{stats.elapsed.toFixed(1)}s</span>
          </div>
        </div>
        {epilogue && (
          <div className="epilogue">
            <span className="epilogue-speaker">{epilogue.speaker}:</span> {epilogue.text}
          </div>
        )}
        <div className="end-actions">
          <button className="primary" onClick={onRestart}>Restart Mission</button>
          <button className="ghost" onClick={onMenu}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}
