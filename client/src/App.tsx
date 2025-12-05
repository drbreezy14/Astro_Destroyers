import { useState } from "react";
import "./App.css";
import type { GameResult, GameStats, NarrativeMessage } from "./game/types";
import { EndScreen } from "./ui/EndScreen";
import { GameScreen } from "./ui/GameScreen";
import { MainMenu } from "./ui/MainMenu";

type Screen = "menu" | "game" | "end";

function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [result, setResult] = useState<GameResult | null>(null);
  const [stats, setStats] = useState<GameStats>({ wavesCleared: 0, elapsed: 0 });
  const [epilogue, setEpilogue] = useState<NarrativeMessage | null>(null);

  const startGame = () => {
    setScreen("game");
  };

  const handleFinished = (gameResult: GameResult, gameStats: GameStats, ending: NarrativeMessage | null) => {
    setResult(gameResult);
    setStats(gameStats);
    setEpilogue(ending);
    setScreen("end");
  };

  const backToMenu = () => {
    setScreen("menu");
  };

  const restartFromEnd = () => {
    setScreen("game");
  };

  return (
    <div className="app">
      {screen === "menu" && <MainMenu onStart={startGame} />}
      {screen === "game" && <GameScreen onQuit={backToMenu} onFinished={handleFinished} />}
      {screen === "end" && result && (
        <EndScreen
          result={result}
          stats={stats}
          epilogue={epilogue}
          onRestart={restartFromEnd}
          onMenu={backToMenu}
        />
      )}
    </div>
  );
}

export default App;
