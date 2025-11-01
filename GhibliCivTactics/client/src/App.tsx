import "@fontsource/inter";
import { useStrategyGame } from "./lib/stores/useStrategyGame";
import { MainMenu } from "./components/MainMenu";
import { GameUI } from "./components/GameUI";

function App() {
  const { phase } = useStrategyGame();

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {phase === "menu" && <MainMenu />}
      {(phase === "playing" || phase === "combat") && <GameUI />}
    </div>
  );
}

export default App;
