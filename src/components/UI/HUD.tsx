import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "../../store/gameStore";
import { useState, useEffect, useRef, useCallback } from "react";

interface HUDProps {
  onRecipeBookClick: () => void;
}

const HUD = ({ onRecipeBookClick }: HUDProps) => {
  const score = useGameStore((state) => state.score);
  const money = useGameStore((state) => state.money);
  const level = useGameStore((state) => state.level);
  const currentOrders = useGameStore((state) => state.currentOrders);
  const completedOrders = useGameStore((state) => state.completedOrders);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [comboCount, setComboCount] = useState(0);
  const [showCombo, setShowCombo] = useState(false);

  // ===== REF UNTUK SOUND LEVEL UP =====
  const levelUpAudioRef = useRef<HTMLAudioElement | null>(null);

  // ===== FUNGSI PUTAR SUARA LEVEL UP =====
  const playLevelUpSound = useCallback(() => {
    try {
      if (!levelUpAudioRef.current) {
        levelUpAudioRef.current = new Audio(
          "https://cdn.pixabay.com/audio/2024/02/06/audio_4d73e45600.mp3",
        );
        levelUpAudioRef.current.volume = 0.6;
      }

      levelUpAudioRef.current.currentTime = 0;
      levelUpAudioRef.current.play().catch((error) => {
        console.log("Level up sound play failed:", error);
      });
    } catch (error) {
      console.error("Error playing level up sound:", error);
    }
  }, []);

  // Subscribe to store
  useEffect(() => {
    const unsub = useGameStore.subscribe((state, prevState) => {
      if (state.level > prevState.level) {
        setShowLevelUp(true);
        playLevelUpSound(); // Putar suara level up
        setTimeout(() => setShowLevelUp(false), 2500);
      }
      if (state.completedOrders.length > prevState.completedOrders.length) {
        setComboCount((p) => p + 1);
        setShowCombo(true);
        setTimeout(() => {
          setComboCount(0);
          setShowCombo(false);
        }, 3000);
      }
    });
    return () => unsub();
  }, [playLevelUpSound]);

  const progressToNext = Math.min(
    ((score - (level - 1) * 500) / 500) * 100,
    100,
  );

  return (
    <>
      {/* TOP BAR - Game Title + Stats */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.8rem 1.5rem",
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      >
        {/* Left: Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
          <motion.span
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ fontSize: "1.8rem" }}
          >
            ☕
          </motion.span>
          <div>
            <div
              style={{
                color: "#FFD700",
                fontSize: "1rem",
                fontWeight: "bold",
                letterSpacing: "1px",
              }}
            >
              BARISTA SIMULATOR
            </div>
            <div
              style={{
                color: "#AAA",
                fontSize: "0.65rem",
                letterSpacing: "2px",
              }}
            >
              FIRST PERSON MODE
            </div>
          </div>
        </div>

        {/* Right: Quick Stats */}
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <StatBadge icon="⭐" value={score.toLocaleString()} color="#FFD700" />
          <StatBadge icon="💰" value={`$${money}`} color="#4CAF50" />
          <StatBadge icon="📊" value={`Lv.${level}`} color="#42A5F5" />
        </div>
      </motion.div>

      {/* BOTTOM BAR - Main HUD */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          padding: "0.8rem 1.5rem",
          background:
            "linear-gradient(0deg, rgba(0,0,0,0.7) 0%, transparent 100%)",
        }}
      >
        {/* XP Progress Bar */}
        <div style={{ marginBottom: "0.6rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "0.2rem",
            }}
          >
            <span style={{ color: "#AAA", fontSize: "0.65rem" }}>
              Level {level}
            </span>
            <span style={{ color: "#42A5F5", fontSize: "0.65rem" }}>
              {score}/{level * 500} XP
            </span>
          </div>
          <div
            style={{
              height: "4px",
              background: "rgba(255,255,255,0.1)",
              borderRadius: "2px",
              overflow: "hidden",
            }}
          >
            <motion.div
              animate={{ width: `${progressToNext}%` }}
              style={{
                height: "100%",
                background: "linear-gradient(90deg, #42A5F5, #1E88E5)",
                borderRadius: "2px",
              }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}
        >
          {/* Recipe Book Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRecipeBookClick}
            style={{
              padding: "0.6rem 1.2rem",
              background: "rgba(139,69,19,0.8)",
              backdropFilter: "blur(10px)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "25px",
              cursor: "pointer",
              fontSize: "0.8rem",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              pointerEvents: "auto",
            }}
          >
            <span>📖</span> Recipes <KeyHint>R</KeyHint>
          </motion.button>

          {/* Order Status */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.5rem 1rem",
              background: "rgba(0,0,0,0.5)",
              borderRadius: "25px",
              backdropFilter: "blur(10px)",
            }}
          >
            <span style={{ color: "#FF9800", fontSize: "0.8rem" }}>
              📋 {currentOrders.length}
            </span>
            <span style={{ color: "#666" }}>|</span>
            <span style={{ color: "#4CAF50", fontSize: "0.8rem" }}>
              ✅ {completedOrders.length}
            </span>
          </div>
        </div>
      </motion.div>

      {/* COMBO POPUP */}
      <AnimatePresence>
        {showCombo && comboCount > 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5 }}
            style={{
              position: "absolute",
              top: "30%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 50,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FF6B6B, #FF8E53)",
                padding: "0.6rem 1.5rem",
                borderRadius: "25px",
                color: "white",
                fontWeight: "bold",
                fontSize: "1.2rem",
              }}
            >
              🔥 {comboCount}x COMBO!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEVEL UP */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0, scale: 0, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0, rotate: 10 }}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 200,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FFD700, #FFA000)",
                padding: "1.5rem 3rem",
                borderRadius: "20px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "3rem" }}>🎉</div>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: "bold",
                  color: "#333",
                }}
              >
                LEVEL UP!
              </div>
              <div style={{ fontSize: "1rem", color: "#555" }}>
                Level {level}!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Helper Components
const StatBadge = ({
  icon,
  value,
  color,
}: {
  icon: string;
  value: string;
  color: string;
}) => (
  <motion.div
    whileHover={{ scale: 1.1 }}
    style={{
      display: "flex",
      alignItems: "center",
      gap: "0.3rem",
      background: "rgba(0,0,0,0.4)",
      padding: "0.3rem 0.6rem",
      borderRadius: "20px",
      backdropFilter: "blur(5px)",
    }}
  >
    <span style={{ fontSize: "0.9rem" }}>{icon}</span>
    <span style={{ color, fontSize: "0.75rem", fontWeight: "bold" }}>
      {value}
    </span>
  </motion.div>
);

const KeyHint = ({ children }: { children: string }) => (
  <span
    style={{
      fontSize: "0.6rem",
      color: "#AAA",
      background: "rgba(255,255,255,0.1)",
      padding: "0.1rem 0.3rem",
      borderRadius: "3px",
    }}
  >
    {children}
  </span>
);

export default HUD;
