import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { coffeeRecipes } from "../../utils/coffeeRecipes";

interface RecipeBookProps {
  onClose: () => void;
}

const RecipeBook = ({ onClose }: RecipeBookProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const recipesPerPage = 4;
  const totalPages = Math.ceil(coffeeRecipes.length / recipesPerPage);

  const getCurrentRecipes = () => {
    const start = currentPage * recipesPerPage;
    const end = start + recipesPerPage;
    return coffeeRecipes.slice(start, end);
  };

  const nextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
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
  };

  const getDifficultyStars = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "⭐";
      case "medium":
        return "⭐⭐";
      case "hard":
        return "⭐⭐⭐";
      default:
        return "";
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.3, type: "spring", damping: 25 }}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "700px",
          maxWidth: "92vw",
          maxHeight: "85vh",
          zIndex: 100,
        }}
      >
        {/* Buku Container */}
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "linear-gradient(145deg, #FFF8F0, #F5EDE3)",
            borderRadius: "16px",
            boxShadow:
              "0 20px 60px rgba(0,0,0,0.3), 0 0 0 1px rgba(139,115,85,0.15)",
            padding: "30px",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            border: "2px solid #8B7355",
            overflow: "hidden",
          }}
        >
          {/* Decorative border */}
          <div
            style={{
              position: "absolute",
              top: "8px",
              left: "8px",
              right: "8px",
              bottom: "8px",
              border: "1px solid rgba(139,115,85,0.1)",
              borderRadius: "12px",
              pointerEvents: "none",
            }}
          />

          {/* Header Buku */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: "15px",
              borderBottom: "2px solid rgba(139,115,85,0.15)",
              marginBottom: "20px",
              flexShrink: 0,
              position: "relative",
              zIndex: 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "1.8rem" }}>📖</span>
              <div>
                <h2
                  style={{
                    margin: 0,
                    color: "#2c1810",
                    fontSize: "1.3rem",
                    fontWeight: "700",
                    letterSpacing: "0.5px",
                  }}
                >
                  Coffee Recipe Book
                </h2>
                <p
                  style={{
                    margin: 0,
                    color: "#8B7355",
                    fontSize: "0.75rem",
                    fontWeight: "500",
                  }}
                >
                  Page {currentPage + 1} of {totalPages} •{" "}
                  {coffeeRecipes.length} recipes
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                background: "rgba(44,24,16,0.06)",
                border: "1px solid rgba(44,24,16,0.1)",
                color: "#2c1810",
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                cursor: "pointer",
                fontSize: "1.1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(44,24,16,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(44,24,16,0.06)";
              }}
            >
              ✕
            </button>
          </div>

          {/* Recipes Grid */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "15px",
              overflow: "hidden",
              position: "relative",
              zIndex: 1,
            }}
          >
            <AnimatePresence mode="wait">
              {getCurrentRecipes().map((recipe, index) => {
                const difficultyColor = getDifficultyColor(recipe.difficulty);
                const difficultyStars = getDifficultyStars(recipe.difficulty);

                return (
                  <motion.div
                    key={recipe.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.05,
                    }}
                    style={{
                      background: "rgba(255,255,255,0.7)",
                      padding: "16px 18px",
                      borderRadius: "12px",
                      border: "1px solid rgba(139,115,85,0.1)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                      display: "flex",
                      flexDirection: "column",
                      transition: "all 0.2s",
                      cursor: "default",
                    }}
                    whileHover={{
                      scale: 1.02,
                      boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                      borderColor: "rgba(139,115,85,0.2)",
                    }}
                  >
                    {/* Recipe Header */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "8px",
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          color: "#2c1810",
                          fontSize: "1rem",
                          fontWeight: "700",
                        }}
                      >
                        ☕ {recipe.name}
                      </h3>
                      <span
                        style={{
                          fontSize: "0.65rem",
                          color: difficultyColor,
                          fontWeight: "600",
                          background: `${difficultyColor}12`,
                          padding: "2px 10px",
                          borderRadius: "12px",
                          border: `1px solid ${difficultyColor}25`,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {difficultyStars} {recipe.difficulty}
                      </span>
                    </div>

                    {/* Ingredients */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "4px",
                        marginBottom: "10px",
                      }}
                    >
                      {recipe.ingredients.map((ing, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: "0.65rem",
                            background: "rgba(139,115,85,0.08)",
                            padding: "2px 10px",
                            borderRadius: "10px",
                            color: "#5a4030",
                            fontWeight: "500",
                            textTransform: "capitalize",
                          }}
                        >
                          {ing.replace(/_/g, " ")}
                        </span>
                      ))}
                    </div>

                    {/* Recipe Footer */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: "auto",
                        paddingTop: "8px",
                        borderTop: "1px solid rgba(139,115,85,0.06)",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.7rem",
                          color: "#8B7355",
                          fontWeight: "500",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        ⏱️ {recipe.preparationTime / 1000}s
                      </span>
                      <span
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: "700",
                          color: "#2c1810",
                        }}
                      >
                        💰 ${recipe.price}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Navigation Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "15px",
              paddingTop: "15px",
              borderTop: "2px solid rgba(139,115,85,0.1)",
              flexShrink: 0,
              position: "relative",
              zIndex: 1,
            }}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevPage}
              disabled={currentPage === 0}
              style={{
                padding: "8px 22px",
                background:
                  currentPage === 0
                    ? "rgba(139,115,85,0.08)"
                    : "linear-gradient(135deg, #2c1810, #4a2c1a)",
                color: currentPage === 0 ? "#8B7355" : "white",
                border: "none",
                borderRadius: "10px",
                cursor: currentPage === 0 ? "not-allowed" : "pointer",
                fontSize: "0.85rem",
                fontWeight: "600",
                transition: "all 0.2s",
                opacity: currentPage === 0 ? 0.5 : 1,
              }}
            >
              ◀ Previous
            </motion.button>

            {/* Page indicator */}
            <div
              style={{
                display: "flex",
                gap: "6px",
                alignItems: "center",
              }}
            >
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (idx !== currentPage) {
                      setCurrentPage(idx);
                    }
                  }}
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background:
                      idx === currentPage ? "#2c1810" : "rgba(139,115,85,0.2)",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    transition: "all 0.3s",
                    transform: idx === currentPage ? "scale(1.3)" : "scale(1)",
                  }}
                />
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={nextPage}
              disabled={currentPage === totalPages - 1}
              style={{
                padding: "8px 22px",
                background:
                  currentPage === totalPages - 1
                    ? "rgba(139,115,85,0.08)"
                    : "linear-gradient(135deg, #2c1810, #4a2c1a)",
                color: currentPage === totalPages - 1 ? "#8B7355" : "white",
                border: "none",
                borderRadius: "10px",
                cursor:
                  currentPage === totalPages - 1 ? "not-allowed" : "pointer",
                fontSize: "0.85rem",
                fontWeight: "600",
                transition: "all 0.2s",
                opacity: currentPage === totalPages - 1 ? 0.5 : 1,
              }}
            >
              Next ▶
            </motion.button>
          </div>

          {/* Decorative elements */}
          <div
            style={{
              position: "absolute",
              bottom: "20px",
              right: "25px",
              color: "rgba(139,115,85,0.06)",
              fontSize: "5rem",
              pointerEvents: "none",
              fontFamily: "serif",
            }}
          >
            ☕
          </div>

          {/* Corner curl effect */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              right: 0,
              width: "35px",
              height: "35px",
              background:
                "linear-gradient(135deg, transparent 50%, rgba(139,115,85,0.04) 50%)",
              borderRadius: "0 0 16px 0",
              pointerEvents: "none",
            }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default RecipeBook;
