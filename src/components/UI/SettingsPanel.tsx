import { motion } from "framer-motion";
import { useGameStore } from "../../store/gameStore";

interface SettingsPanelProps {
  onClose: () => void;
}

const SettingsPanel = ({ onClose }: SettingsPanelProps) => {
  const { isMusicOn, isSoundOn, volume, toggleMusic, toggleSound, setVolume } =
    useGameStore();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        padding: "2.5rem",
        borderRadius: "20px",
        minWidth: "400px",
        color: "white",
        zIndex: 20,
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <h2 style={{ fontSize: "2rem", marginBottom: "2rem", color: "#FFD700" }}>
        ⚙️ Settings
      </h2>

      {/* Music Toggle */}
      <SettingRow label="🎵 Music">
        <ToggleSwitch isOn={isMusicOn} onToggle={toggleMusic} />
      </SettingRow>

      {/* Sound Toggle */}
      <SettingRow label="🔊 Sound Effects">
        <ToggleSwitch isOn={isSoundOn} onToggle={toggleSound} />
      </SettingRow>

      {/* Volume Slider */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label
          style={{
            display: "block",
            marginBottom: "0.5rem",
            fontSize: "1.1rem",
          }}
        >
          🔊 Volume: {Math.round(volume * 100)}%
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={volume * 100}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          style={{
            width: "100%",
            height: "6px",
            background: "linear-gradient(90deg, #FFD700, #FF9800)",
            borderRadius: "3px",
            outline: "none",
            WebkitAppearance: "none",
          }}
        />
      </div>

      {/* Controls Info */}
      <div
        style={{
          background: "rgba(255,255,255,0.1)",
          padding: "1rem",
          borderRadius: "10px",
          marginBottom: "1.5rem",
        }}
      >
        <h3 style={{ marginBottom: "0.5rem", color: "#FFD700" }}>
          🎮 Controls
        </h3>
        <div style={{ fontSize: "0.9rem", lineHeight: "1.8" }}>
          <div>🖱️ Left Click - Interact</div>
          <div>🖱️ Right Click + Drag - Rotate View</div>
          <div>🔄 Scroll - Zoom In/Out</div>
          <div>⌨️ ESC - Pause Game</div>
          <div>⌨️ R - Open Recipe Book</div>
        </div>
      </div>

      {/* Close Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClose}
        style={{
          width: "100%",
          padding: "1rem",
          background: "linear-gradient(135deg, #FFD700, #FF9800)",
          color: "#1a1a2e",
          border: "none",
          borderRadius: "10px",
          cursor: "pointer",
          fontSize: "1.1rem",
          fontWeight: "bold",
        }}
      >
        ✓ Done
      </motion.button>
    </motion.div>
  );
};

// Helper Components
const SettingRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "1.5rem",
    }}
  >
    <span style={{ fontSize: "1.1rem" }}>{label}</span>
    {children}
  </div>
);

const ToggleSwitch = ({
  isOn,
  onToggle,
}: {
  isOn: boolean;
  onToggle: () => void;
}) => (
  <motion.button
    onClick={onToggle}
    style={{
      width: "60px",
      height: "30px",
      borderRadius: "15px",
      background: isOn ? "#4CAF50" : "#666",
      position: "relative",
      cursor: "pointer",
      border: "none",
      padding: 0,
    }}
    whileTap={{ scale: 0.95 }}
  >
    <motion.div
      animate={{ x: isOn ? 30 : 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      style={{
        width: "26px",
        height: "26px",
        borderRadius: "50%",
        background: "white",
        position: "absolute",
        top: "2px",
        left: "2px",
      }}
    />
  </motion.button>
);

export default SettingsPanel;
