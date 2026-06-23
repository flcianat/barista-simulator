/* eslint-disable @typescript-eslint/no-unused-vars */
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "../../store/gameStore";
import { useState, useRef, useEffect } from "react";
import SettingsPanel from "./SettingsPanel";

const MainMenu = () => {
  const { startGame } = useGameStore();
  const [showSettings, setShowSettings] = useState(false);
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isAudioReady, setIsAudioReady] = useState(false);

  // Background canvas setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      drawBackground(ctx, canvas);
    };

    const drawBackground = (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
    ) => {
      const img = new Image();
      img.src = "/cafe_background.jpg";

      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Cover mode - maintain aspect ratio
        const imgAspect = img.width / img.height;
        const canvasAspect = canvas.width / canvas.height;

        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasAspect > imgAspect) {
          drawHeight = canvas.height;
          drawWidth = canvas.height * imgAspect;
          offsetX = (canvas.width - drawWidth) / 2;
          offsetY = 0;
        } else {
          drawWidth = canvas.width;
          drawHeight = canvas.width / imgAspect;
          offsetX = 0;
          offsetY = (canvas.height - drawHeight) / 2;
        }

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

        // Subtle dark overlay for better readability
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };

      img.onerror = () => {
        console.error("❌ Failed to load cafe_background.jpg");
        // Fallback warm gradient
        const gradient = ctx.createRadialGradient(
          canvas.width / 2,
          canvas.height / 2,
          0,
          canvas.width / 2,
          canvas.height / 2,
          canvas.width / 2,
        );
        gradient.addColorStop(0, "#2c1810");
        gradient.addColorStop(1, "#1a0e08");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  // Audio setup - Auto play on mount
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.3;

      // Try to auto-play audio
      const playAudio = async () => {
        try {
          await audioRef.current?.play();
          setIsMusicPlaying(true);
          setIsAudioReady(true);
          console.log("🎵 Music started playing automatically");
        } catch (error) {
          console.log(
            "⚠️ Auto-play prevented by browser. User needs to interact first.",
          );
          setIsAudioReady(true);
          // Browser might block auto-play, but we'll try again on user interaction
        }
      };

      playAudio();

      // Handle when audio is ready to play
      const handleCanPlay = () => {
        setIsAudioReady(true);
      };

      audioRef.current.addEventListener("canplay", handleCanPlay);

      return () => {
        audioRef.current?.removeEventListener("canplay", handleCanPlay);
        audioRef.current?.pause();
      };
    }
  }, []);

  const toggleMusic = async () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
        setIsMusicPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setIsMusicPlaying(true);
        } catch (e) {
          console.log("Audio play failed:", e);
        }
      }
    }
  };

  const menuItems = [
    {
      id: "play",
      label: "☕ Start Game",
      description: "Begin your barista journey",
      action: () => startGame(),
      color: "#C27A5A",
    },
  ];

  return (
    <>
      {/* Audio element with autoPlay attribute */}
      <audio
        ref={audioRef}
        src="/bg_music.wav"
        loop
        autoPlay
        muted={!isAudioReady} // Mute initially until audio is ready
      />

      {/* Background Canvas - positioned behind everything */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
          display: "block",
        }}
      />

      {/* Menu Content - positioned on top of background */}
      <AnimatePresence>
        {!showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98, filter: "blur(15px)" }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            {/* Title Section */}
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 1.2, ease: "easeOut" }}
              style={{
                textAlign: "center",
                marginBottom: "3.5rem",
                pointerEvents: "auto",
              }}
            >
              <motion.h1
                animate={{
                  textShadow: [
                    "0 4px 20px rgba(0,0,0,0.5)",
                    "0 4px 30px rgba(234, 216, 177, 0.3)",
                    "0 4px 20px rgba(0,0,0,0.5)",
                  ],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                style={{
                  fontSize: "4.5rem",
                  fontWeight: "800",
                  color: "#FEFAE0",
                  marginBottom: "0.5rem",
                  fontFamily: "'Quicksand', Georgia, serif",
                  letterSpacing: "1px",
                  textShadow: "0 2px 10px rgba(0,0,0,0.3)",
                }}
              >
                Barista Simulator
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1 }}
                style={{
                  fontSize: "1.2rem",
                  color: "#faf8f7",
                  letterSpacing: "2px",
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}
              >
                Master the art of coffee making
              </motion.p>
            </motion.div>

            {/* Menu Items Section */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.2rem",
                width: "320px",
                pointerEvents: "auto",
              }}
            >
              {menuItems.map((item, index) => (
                <motion.button
                  key={item.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 + index * 0.15, duration: 0.5 }}
                  whileHover={{
                    scale: 1.03,
                    boxShadow: `0 8px 25px ${item.color}60`,
                    backgroundColor: item.color,
                  }}
                  whileTap={{ scale: 0.97 }}
                  onHoverStart={() => setIsHovered(item.id)}
                  onHoverEnd={() => setIsHovered(null)}
                  onClick={item.action}
                  style={{
                    padding: "1rem 2rem",
                    backgroundColor: `${item.color}D9`,
                    color: "#FAFAFA",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "30px",
                    cursor: "pointer",
                    backdropFilter: "blur(8px)",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
                    transition: "all 0.4s ease",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "1.2rem",
                        fontWeight: "600",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        opacity: 0.85,
                        fontWeight: "400",
                      }}
                    >
                      {item.description}
                    </span>
                  </motion.div>
                </motion.button>
              ))}
            </motion.div>

            {/* Music Toggle Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
              onClick={toggleMusic}
              whileHover={{
                scale: 1.05,
                backgroundColor: "rgba(212, 163, 115, 0.4)",
              }}
              whileTap={{ scale: 0.95 }}
              style={{
                position: "absolute",
                bottom: "2rem",
                left: "2rem",
                backgroundColor: "rgba(0, 0, 0, 0.4)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "50%",
                width: "45px",
                height: "45px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.2rem",
                cursor: "pointer",
                pointerEvents: "auto",
                color: "#FEFAE0",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
              }}
              title={isMusicPlaying ? "Mute Music" : "Play Music"}
            >
              {isMusicPlaying ? "🎵" : "🔈"}
            </motion.button>

            {/* Version */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 1.5, duration: 1 }}
              style={{
                position: "absolute",
                bottom: "2rem",
                right: "2rem",
                color: "#EAD8B1",
                fontSize: "0.85rem",
                fontWeight: "400",
                pointerEvents: "auto",
                letterSpacing: "1px",
                textShadow: "0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              v1.0.0 | Made with 🤎
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <SettingsPanel onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default MainMenu;
