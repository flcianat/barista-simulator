import { useState, useEffect, useCallback, useRef } from "react";
import { useGameStore } from "../../store/gameStore";
import HUD from "../UI/HUD";
import OrderPanel from "../UI/OrderPanel";
import RecipeBook from "../UI/RecipeBook";
import PreparationMiniGame from "./PreparationMiniGame";
import { motion, AnimatePresence } from "framer-motion";

const GameUI = () => {
  const [showRecipeBook, setShowRecipeBook] = useState(false);
  const [showMiniGame, setShowMiniGame] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const currentOrders = useGameStore((state) => state.currentOrders);
  const completedOrders = useGameStore((state) => state.completedOrders);
  const completeOrder = useGameStore((state) => state.completeOrder);
  const selectRecipe = useGameStore((state) => state.selectRecipe);
  const level = useGameStore((state) => state.level);

  const currentOrdersRef = useRef(currentOrders);
  const completedOrdersRef = useRef(completedOrders);
  const levelRef = useRef(level);

  // ===== REF UNTUK SOUND =====
  // Ref untuk tracking jumlah order sebelumnya (deteksi order baru)
  const prevOrderCountRef = useRef(currentOrders.length);

  // Ref untuk audio element (reuse)
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    currentOrdersRef.current = currentOrders;
  }, [currentOrders]);

  useEffect(() => {
    completedOrdersRef.current = completedOrders;
  }, [completedOrders]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  // ===== FUNGSI PUTAR SUARA DARI CDN =====
  const playOrderSound = useCallback(() => {
    try {
      // Buat audio element dengan URL CDN jika belum ada
      if (!audioRef.current) {
        audioRef.current = new Audio(
          "https://cdn.pixabay.com/audio/2024/11/10/audio_7ba927e7c2.mp3",
        );
        audioRef.current.volume = 0.5; // Atur volume (0-1)
      }

      // Reset audio ke awal
      audioRef.current.currentTime = 0;

      // Putar suara
      audioRef.current.play().catch((error) => {
        console.log("Sound play failed (autoplay blocked):", error);
        // Fallback jika autoplay diblokir - tidak perlu action tambahan
      });
    } catch (error) {
      console.error("Error playing sound:", error);
    }
  }, []);

  // ===== DETEKSI ORDER BARU DAN PUTAR SUARA =====
  useEffect(() => {
    // Cek apakah ada order baru (jumlah order bertambah)
    if (currentOrders.length > prevOrderCountRef.current) {
      playOrderSound();
    }
    // Update ref dengan jumlah order terbaru
    prevOrderCountRef.current = currentOrders.length;
  }, [currentOrders]);

  const showNotification = useCallback(
    (message: string, type: "success" | "error" | "info") => {
      setNotification({ message, type });
      setTimeout(() => {
        setNotification(null);
      }, 3000);
    },
    [],
  );

  const handlePrepareOrder = useCallback(
    (orderId: string) => {
      const order = currentOrdersRef.current.find((o) => o.id === orderId);
      if (!order) return;

      console.log(`☕ Preparing: ${order.recipe.name}`);
      setSelectedOrderId(orderId);
      selectRecipe(order.recipe);
      setShowMiniGame(true);
    },
    [selectRecipe],
  );

  // ===== DI DALAM KOMPONEN GameUI =====

  // ===== REF UNTUK SOUND =====
  const serveAudioRef = useRef<HTMLAudioElement | null>(null);

  // ===== FUNGSI PUTAR SUARA SERVE (SUKSES) =====
  const playServeSound = useCallback(() => {
    try {
      if (!serveAudioRef.current) {
        serveAudioRef.current = new Audio(
          "https://cdn.pixabay.com/audio/2025/06/23/audio_104bf5d43d.mp3",
        );
        serveAudioRef.current.volume = 0.5;
      }

      serveAudioRef.current.currentTime = 0;
      serveAudioRef.current.play().catch((error) => {
        console.log("Serve sound play failed:", error);
      });
    } catch (error) {
      console.error("Error playing serve sound:", error);
    }
  }, []);

  // ===== HANDLE MINI GAME COMPLETE - MODIFIKASI =====
  const handleMiniGameComplete = useCallback(
    (success: boolean) => {
      setShowMiniGame(false);

      if (success && selectedOrderId) {
        completeOrder(selectedOrderId);
        showNotification("☕ Coffee served!", "success");
        playServeSound(); // Putar suara sukses
      } else {
        showNotification("❌ Failed to make coffee! Try again.", "error");
      }

      setSelectedOrderId(null);
      selectRecipe(null);
    },
    [
      selectedOrderId,
      completeOrder,
      selectRecipe,
      showNotification,
      playServeSound,
    ],
  );

  const handleMiniGameCancel = useCallback(() => {
    setShowMiniGame(false);
    setSelectedOrderId(null);
    selectRecipe(null);
  }, [selectRecipe]);

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state, prevState) => {
      if (state.completedOrders.length > prevState.completedOrders.length) {
        const lastOrder =
          state.completedOrders[state.completedOrders.length - 1];
        if (lastOrder) {
          setNotification({
            message: `✅ ${lastOrder.recipe.name} for ${lastOrder.customerName} completed! +${lastOrder.score} points`,
            type: "success",
          });
          setTimeout(() => {
            setNotification(null);
          }, 3000);
        }
      }

      if (state.level > prevState.level) {
        setNotification({
          message: `🎉 Level Up! You are now level ${state.level}!`,
          type: "info",
        });
        setTimeout(() => {
          setNotification(null);
        }, 3000);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case "r":
          setShowRecipeBook((prev) => !prev);
          break;
        case "1":
        case "2":
        case "3":
        case "4":
        case "5": {
          const index = parseInt(e.key) - 1;
          const orders = currentOrdersRef.current;
          if (orders[index]) {
            handlePrepareOrder(orders[index].id);
          }
          break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handlePrepareOrder]);

  return (
    <>
      {/* HUD - Top Left */}
      <HUD onRecipeBookClick={() => setShowRecipeBook(!showRecipeBook)} />

      {/* Order Panel - CENTERED */}
      <div
        style={{
          position: "absolute",
          top: "0%",
          left: "26%",
          transform: "translate(-50%, -50%)",
          zIndex: 10,
          width: "100%",
          maxWidth: "800px",
          padding: "0 1rem",
          pointerEvents: "none", // Agar tidak menghalangi interaksi dengan 3D scene
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          {/* Mengaktifkan interaksi hanya pada panel */}
          <OrderPanel
            orders={currentOrders}
            onPrepareOrder={handlePrepareOrder}
          />
        </div>
      </div>

      {/* Recipe Book Modal */}
      <AnimatePresence>
        {showRecipeBook && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              position: "absolute",
              top: "20%",
              left: "40%",
              transform: "translate(-50%, -50%)",
              zIndex: 200,
              width: "90vw",
              maxWidth: "800px",
              maxHeight: "90vh",
            }}
          >
            <RecipeBook onClose={() => setShowRecipeBook(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini Game Modal - FULLSCREEN OVERLAY */}
      <AnimatePresence>
        {showMiniGame && selectedOrderId && (
          <>
            {/* Dark overlay background */}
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
                backdropFilter: "blur(5px)",
                zIndex: 99,
              }}
              onClick={handleMiniGameCancel}
            />
            {/* Mini Game Container - CENTERED */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{
                position: "absolute",
                top: "20%",
                left: "30%",
                transform: "translate(-50%, -50%)",
                zIndex: 100,
                width: "100%",
                maxWidth: "900px",
                height: "80vh",
                maxHeight: "600px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PreparationMiniGame
                orderId={selectedOrderId}
                onComplete={handleMiniGameComplete}
                onCancel={handleMiniGameCancel}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -50, x: "-50%" }}
            style={{
              position: "absolute",
              bottom: "2rem",
              left: "50%",
              transform: "translateX(-50%)",
              background:
                notification.type === "success"
                  ? "rgba(76, 175, 80, 0.9)"
                  : notification.type === "error"
                    ? "rgba(244, 67, 54, 0.9)"
                    : "rgba(33, 150, 243, 0.9)",
              color: "white",
              padding: "1rem 2rem",
              borderRadius: "12px",
              fontSize: "1.1rem",
              fontWeight: "bold",
              zIndex: 200,
              backdropFilter: "blur(10px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              whiteSpace: "nowrap",
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Control Hints */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        style={{
          position: "absolute",
          bottom: "1rem",
          left: "1rem",
          background: "rgba(0,0,0,0.5)",
          color: "rgba(255,255,255,0.7)",
          padding: "0.8rem",
          borderRadius: "8px",
          fontSize: "0.8rem",
          zIndex: 10,
          backdropFilter: "blur(5px)",
        }}
      >
        <div>⌨️ R: Recipe Book | 1-5: Quick Select | ESC: Pause</div>
      </motion.div>
    </>
  );
};

export default GameUI;
