import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Order } from "../../types/game";

interface OrderPanelProps {
  orders: Order[];
  onPrepareOrder: (orderId: string) => void;
}

const OrderPanel = ({ orders, onPrepareOrder }: OrderPanelProps) => {
  const [currentTime, setCurrentTime] = useState(0);

  // ✅ Timer - setState di dalam callback interval
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getDifficultyColor = useCallback((difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "#4CAF50";
      case "medium":
        return "#FF9800";
      case "hard":
        return "#f44336";
      default:
        return "#666";
    }
  }, []);

  const getTimeProgress = useCallback((order: Order, now: number) => {
    if (!now) return 0;
    const timestamp = parseInt(order.id.split("-")[1]);
    if (isNaN(timestamp)) return 0;
    const elapsed = now - timestamp;
    const progress = (elapsed / order.timeLimit) * 100;
    return Math.min(Math.max(progress, 0), 100);
  }, []);

  const getTimeLeft = useCallback((order: Order, now: number) => {
    if (!now) return Math.ceil(order.timeLimit / 1000);
    const timestamp = parseInt(order.id.split("-")[1]);
    if (isNaN(timestamp)) return 0;
    const elapsed = now - timestamp;
    const remaining = order.timeLimit - elapsed;
    return Math.max(0, Math.ceil(remaining / 1000));
  }, []);

  const getTimeColor = useCallback((progress: number) => {
    if (progress > 80) return "#f44336";
    if (progress > 50) return "#FF9800";
    return "#4CAF50";
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        top: "1rem",
        right: "1rem",
        width: "300px",
        maxHeight: "80vh",
        overflowY: "auto",
        zIndex: 50, // ✅ Naikkan zIndex
        pointerEvents: "auto", // ✅ Pastikan bisa interaksi
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(10px)",
          borderRadius: "16px",
          padding: "1rem",
          marginBottom: "1rem",
          color: "white",
          border: "1px solid rgba(255,255,255,0.1)",
          pointerEvents: "auto",
        }}
      >
        <h3
          style={{
            margin: 0,
            marginBottom: "0.5rem",
            color: "#FFD700",
            textAlign: "center",
          }}
        >
          📋 Orders ({orders.length})
        </h3>
      </div>

      {/* Order List */}
      <AnimatePresence mode="popLayout">
        {orders.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(10px)",
              borderRadius: "12px",
              padding: "2rem",
              textAlign: "center",
              color: "#AAA",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>☕</div>
            <div>Waiting for orders...</div>
            <div
              style={{ fontSize: "0.8rem", marginTop: "0.5rem", color: "#666" }}
            >
              New orders will appear here
            </div>
          </motion.div>
        ) : (
          orders.map((order, index) => {
            const timeProgress = getTimeProgress(order, currentTime);
            const timeLeft = getTimeLeft(order, currentTime);
            const timeColor = getTimeColor(timeProgress);
            const difficultyColor = getDifficultyColor(order.recipe.difficulty);

            return (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, x: 100, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100, scale: 0.9 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  delay: index * 0.05,
                }}
                whileHover={{ scale: 1.02 }}
                style={{
                  background: "rgba(255,255,255,0.95)",
                  padding: "1rem",
                  marginBottom: "0.8rem",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                  color: "#333",
                  pointerEvents: "auto", // ✅
                }}
              >
                {/* Customer Name & Recipe */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "0.5rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: "bold",
                        fontSize: "1.1rem",
                        color: "#2d1b0e",
                      }}
                    >
                      👤 {order.customerName}
                    </div>
                    <div style={{ fontSize: "1rem", color: "#555" }}>
                      ☕ {order.recipe.name}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "inline-block",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                      fontSize: "0.7rem",
                      fontWeight: "bold",
                      background: difficultyColor + "20",
                      color: difficultyColor,
                      border: `1px solid ${difficultyColor}`,
                    }}
                  >
                    {order.recipe.difficulty.toUpperCase()}
                  </div>
                </div>

                {/* Time Progress */}
                <div style={{ marginBottom: "0.8rem" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.8rem",
                      marginBottom: "0.3rem",
                    }}
                  >
                    <span>⏱️ Time remaining</span>
                    <span
                      style={{
                        color: timeColor,
                        fontWeight: timeLeft <= 10 ? "bold" : "normal",
                      }}
                    >
                      {timeLeft}s
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: "6px",
                      background: "rgba(0,0,0,0.1)",
                      borderRadius: "3px",
                      overflow: "hidden",
                    }}
                  >
                    <motion.div
                      animate={{ width: `${100 - timeProgress}%` }}
                      transition={{ duration: 0.5, ease: "linear" }}
                      style={{
                        height: "100%",
                        background: timeColor,
                        borderRadius: "3px",
                      }}
                    />
                  </div>
                </div>

                {/* Price & Score */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.8rem",
                    color: "#777",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span>💰 ${order.recipe.price}</span>
                  <span>⭐ +{order.score} pts</span>
                </div>

                {/* ✅ TOMBOL - Pastikan bisa diklik */}
                <motion.button
                  whileHover={{
                    scale: 1.02,
                    boxShadow: "0 4px 15px rgba(76,175,80,0.4)",
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation(); // ✅ Cegah bubbling
                    e.preventDefault(); // ✅ Cegah default
                    console.log(
                      "🖱️ Prepare button clicked! Order ID:",
                      order.id,
                    );
                    onPrepareOrder(order.id);
                  }}
                  style={{
                    width: "100%",
                    padding: "0.7rem",
                    background: "linear-gradient(135deg, #4CAF50, #45a049)",
                    color: "white",
                    border: "2px solid white", // ✅ Border putih biar jelas
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                    fontWeight: "bold",
                    pointerEvents: "auto", // ✅
                    zIndex: 999, // ✅ Tinggi
                    position: "relative",
                  }}
                >
                  ☕ Prepare Order {index < 9 ? `(Key ${index + 1})` : ""}
                </motion.button>
              </motion.div>
            );
          })
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderPanel;
