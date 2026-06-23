import { motion } from "framer-motion";
import { useGameStore } from "../../store/gameStore";

const GamePaused = () => {
  const { resumeGame, quitToMenu } = useGameStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 20,
        backdropFilter: "blur(5px)",
      }}
    >
      <motion.h2
        initial={{ y: -50 }}
        animate={{ y: 0 }}
        style={{ color: "white", fontSize: "3rem", marginBottom: "2rem" }}
      >
        ⏸️ Game Paused
      </motion.h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={resumeGame}
          style={{
            padding: "1rem 3rem",
            background: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "1.2rem",
            cursor: "pointer",
          }}
        >
          ▶️ Resume
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={quitToMenu}
          style={{
            padding: "1rem 3rem",
            background: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "1.2rem",
            cursor: "pointer",
          }}
        >
          🏠 Quit to Menu
        </motion.button>
      </div>
    </motion.div>
  );
};

export default GamePaused;
