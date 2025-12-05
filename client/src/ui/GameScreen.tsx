import { useEffect, useRef, useState } from "react";
import { createGameEngine } from "../game/engine";
import type { GameController, GameResult, GameStats, HUDState, NarrativeMessage } from "../game/types";
import { emitNarrativeEvent } from "../narrative/NarrativeEventBus";
import { DialoguePanel } from "./DialoguePanel";
import { HUD } from "./HUD";
import "./gameScreen.css";

interface GameScreenProps {
  onQuit: () => void;
  onFinished: (result: GameResult, stats: GameStats, epilogue: NarrativeMessage | null) => void;
}

const initialHud: HUDState = {
  playerHealth: 100,
  playerMax: 100,
  crystalHealth: 120,
  crystalMax: 120,
  wave: 0,
  totalWaves: 3,
};

export function GameScreen({ onQuit, onFinished }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameController | null>(null);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<HUDState>(initialHud);
  const [messages, setMessages] = useState<NarrativeMessage[]>([]);
  const latestNarrative = useRef<NarrativeMessage | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    let mounted = true;

    const engine = createGameEngine({
      canvas: canvasRef.current,
      onNarrativeEvent: async (payload) => {
        const msg = await emitNarrativeEvent(payload);
        if (!msg) return;
        latestNarrative.current = msg;
        if (!mounted) return;
        setMessages((prev) => [...prev.slice(-3), msg]);
      },
      onGameOver: (result, stats) => {
        setPaused(true);
        onFinished(result, stats, latestNarrative.current);
      },
      onHudUpdate: (next) => mounted && setHud(next),
    });

    engineRef.current = engine;
    engine.start();
    setPaused(false);

    const handlePause = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        togglePause();
      }
    };

    window.addEventListener("keydown", handlePause);

    return () => {
      mounted = false;
      window.removeEventListener("keydown", handlePause);
      engine.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePause = () => {
    if (!engineRef.current) return;
    if (paused) {
      engineRef.current.resume();
      setPaused(false);
    } else {
      engineRef.current.pause();
      setPaused(true);
    }
  };

  const handleRestart = () => {
    setMessages([]);
    latestNarrative.current = null;
    engineRef.current?.start();
    setPaused(false);
  };

  const handleQuit = () => {
    engineRef.current?.stop();
    onQuit();
  };

  return (
    <div className="game-shell">
      <div className="canvas-wrap">
        <canvas ref={canvasRef} className="game-canvas" />
        <HUD {...hud} />
        <DialoguePanel messages={messages} />
        <div className="corner-controls">
          <button onClick={togglePause}>{paused ? "Resume" : "Pause"}</button>
          <button onClick={handleQuit}>Quit</button>
        </div>
        {paused && (
          <div className="pause-overlay">
            <div className="pause-card">
              <p className="eyebrow">Mission Paused</p>
              <h2>Hold for breath</h2>
              <div className="pause-actions">
                <button className="primary" onClick={togglePause}>Resume</button>
                <button className="ghost" onClick={handleRestart}>Restart</button>
                <button className="ghost" onClick={handleQuit}>Quit to Menu</button>
              </div>
              <p className="hint">Escape to toggle pause. Keep the crystal inside the green extraction zone for victory.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
