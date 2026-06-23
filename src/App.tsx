import { useGameStore } from "./store/gameStore";
import ErrorBoundary from "./components/ErrorBoundary";
import MenuScene from "./components/scenes/MenuScene";
import MainMenu from "./components/UI/MainMenu";

import GamePaused from "./components/UI/GamePaused";
import Game from "./components/Game";

function App() {
  const currentScreen = useGameStore((state) => state.currentScreen);

  return (
    <ErrorBoundary>
      <div
        style={{
          width: "100vw",
          height: "100vh",
          overflow: "hidden",
          background: "#1a1a2e",
          position: "relative",
        }}
      >
        {/* 
          ✅ PENTING: Jangan unmount scene saat transisi!
          Gunakan visibility/display instead of conditional rendering
          untuk menghindari WebGL context loss 
        */}

        {/* Menu Scene - selalu render, toggle visibility */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            display: currentScreen === "menu" ? "block" : "none",
          }}
        >
          <MenuScene />
        </div>

        {/* Game Scene - selalu render, toggle visibility */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            display:
              currentScreen === "playing" || currentScreen === "paused"
                ? "block"
                : "none",
          }}
        >
          <Game />
        </div>

        {/* UI Overlays */}
        {currentScreen === "menu" && <MainMenu />}
        {currentScreen === "paused" && <GamePaused />}
      </div>
    </ErrorBoundary>
  );
}

export default App;
