import { useState, useCallback, useRef } from "react";
import { Scene } from "@babylonjs/core";
import GameScene from "./scenes/GameScene";
import GameLoop from "./game/GameLoop";
import GameUI from "./game/GameUI";

const Game = () => {
  const [sceneReady, setSceneReady] = useState(false);
  const sceneRef = useRef<Scene | null>(null);

  const handleSceneReady = useCallback((scene: Scene) => {
    console.log("🎮 Game component: scene ready");
    sceneRef.current = scene;
    setSceneReady(true);
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* 3D Background */}
      <GameScene onSceneReady={handleSceneReady} />

      {/* UI + Game Logic (muncul setelah scene siap) */}
      {sceneReady && (
        <>
          <GameLoop />
          <GameUI />
        </>
      )}
    </div>
  );
};

export default Game;
