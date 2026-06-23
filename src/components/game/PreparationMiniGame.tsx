/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "../../store/gameStore";
import { useGLTF } from "@react-three/drei";

interface Props {
  orderId: string;
  onComplete: (success: boolean) => void;
  onCancel: () => void;
}

// ===== 3D COMPONENTS =====
const Grinder3D = ({
  active,
  onStop,
}: {
  active: boolean;
  onStop: () => void;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/coffee_grinder.glb");

  useFrame(({ clock }) => {
    if (active && groupRef.current) {
      groupRef.current.rotation.y += 0.1;
      groupRef.current.position.y = Math.sin(clock.elapsedTime * 30) * 0.05;
    }
  });

  return (
    <group ref={groupRef} onPointerDown={onStop}>
      <primitive object={scene} scale={0.15} position={[0.2, -0.1, 0]} />
      {active && (
        <mesh position={[0.5, 0.5, 0.5]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial
            color="#FFD700"
            emissive="#FFD700"
            emissiveIntensity={2}
          />
        </mesh>
      )}
    </group>
  );
};

// Preload
useGLTF.preload("/models/coffee_grinder.glb");

const CoffeeCup3D = () => {
  const { scene } = useGLTF("/models/coffee_cup.glb");
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.2;
    }
  });

  if (!scene) {
    return (
      <mesh>
        <torusGeometry args={[1.5, 0.05, 16, 64]} />
        <meshStandardMaterial color="#D4A574" />
      </mesh>
    );
  }

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <primitive object={scene} scale={0.3} position={[0.5, -2, 0]} />
    </group>
  );
};

const Brewer3D = ({ active }: { active: boolean }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/espresso_machine.glb");

  useFrame(({ clock }) => {
    if (active && groupRef.current) {
      // Animasi saat aktif - sedikit bergoyang
      groupRef.current.position.x = Math.sin(clock.elapsedTime * 2) * 0.02;
      groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5) * 0.01;
    }
  });

  // Jika model gagal load, tampilkan fallback
  if (!scene) {
    return (
      <mesh>
        <boxGeometry args={[2, 0.1, 1.5]} />
        <meshStandardMaterial
          color={active ? "#D4A574" : "#B0855A"}
          metalness={0.4}
          roughness={0.3}
        />
      </mesh>
    );
  }

  return (
    <group ref={groupRef}>
      <primitive
        object={scene}
        scale={0.5}
        position={[0.1, -1, 0]}
        rotation={[0, -1, 0]} // Rotasi default
      />
      {/* Indicator light untuk active state */}
      {active && (
        <mesh position={[0, 1.2, 0.8]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial
            color="#FFD700"
            emissive="#FFD700"
            emissiveIntensity={2}
          />
        </mesh>
      )}
    </group>
  );
};

const Steamer3D = ({ active }: { active: boolean }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (active && meshRef.current) {
      meshRef.current.rotation.z = Math.sin(clock.elapsedTime * 20) * 0.1;
    }
  });
  return (
    <mesh ref={meshRef}>
      <cylinderGeometry args={[0.3, 0.3, 3, 32]} />
      <meshStandardMaterial
        color={active ? "#81D4FA" : "#E1F5FE"}
        metalness={0.8}
        roughness={0.15}
      />
    </mesh>
  );
};

// ===== INGREDIENT SELECTOR =====
const IngredientSelector = ({
  ingredients,
  selectedIngredients,
  onSelect,
}: {
  ingredients: string[];
  selectedIngredients: string[];
  onSelect: (ingredient: string) => void;
}) => {
  const ingredientInfo: Record<
    string,
    { emoji: string; color: string; label: string }
  > = {
    coffee: { emoji: "🫘", color: "#6B5B4F", label: "Coffee Beans" },
    water: { emoji: "💧", color: "#3498DB", label: "Water" },
    milk: { emoji: "🥛", color: "#ECF0F1", label: "Milk" },
    cream: { emoji: "🍦", color: "#F5E6D3", label: "Whipped Cream" },
    chocolate: { emoji: "🍫", color: "#6C3483", label: "Chocolate" },
    caramel: { emoji: "🍯", color: "#D35400", label: "Caramel Syrup" },
    whiskey: { emoji: "🥃", color: "#A04000", label: "Whiskey" },
    ice_cream: { emoji: "🍨", color: "#FFF8DC", label: "Ice Cream" },
  };

  return (
    <div style={{ width: "100%" }}>
      <h4 style={{ textAlign: "center", margin: "0 0 1rem", color: "#2D2D2D" }}>
        🛒 Select Ingredients
      </h4>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.8rem",
          justifyContent: "center",
        }}
      >
        {ingredients.map((ing) => {
          const info = ingredientInfo[ing] || {
            emoji: "📦",
            color: "#666",
            label: ing,
          };
          const isSelected = selectedIngredients.includes(ing);

          return (
            <motion.button
              key={ing}
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(ing)}
              disabled={isSelected}
              style={{
                padding: "0.8rem 1.2rem",
                background: isSelected ? "#E8F5E9" : "rgba(255,255,255,0.8)",
                border: `2px solid ${isSelected ? "#4CAF50" : info.color}`,
                borderRadius: "14px",
                cursor: isSelected ? "default" : "pointer",
                fontSize: "1rem",
                fontWeight: "600",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.3rem",
                minWidth: "80px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                transition: "all 0.2s",
                opacity: isSelected ? 0.6 : 1,
              }}
            >
              <span style={{ fontSize: "2rem" }}>
                {isSelected ? "✅" : info.emoji}
              </span>
              <span style={{ fontSize: "0.75rem", color: "#333" }}>
                {info.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

// ===== PROGRESS BAR =====
const ProgressBar = ({
  progress,
  color,
  label,
  showTarget,
  targetStart = 0,
  targetEnd = 100,
}: {
  progress: number;
  color: string;
  label: string;
  showTarget?: boolean;
  targetStart?: number;
  targetEnd?: number;
}) => (
  <div style={{ width: "100%", marginBottom: "0.5rem" }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "0.2rem",
        fontSize: "0.8rem",
      }}
    >
      <span style={{ color: "#6B6B6B" }}>{label}</span>
      <span style={{ color, fontWeight: "bold" }}>{Math.round(progress)}%</span>
    </div>
    <div
      style={{
        height: "10px",
        background: "rgba(0,0,0,0.08)",
        borderRadius: "5px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {showTarget && (
        <div
          style={{
            position: "absolute",
            left: `${targetStart}%`,
            width: `${targetEnd - targetStart}%`,
            height: "100%",
            background: "rgba(76,175,80,0.25)",
            borderLeft: "1px solid rgba(76,175,80,0.5)",
            borderRight: "1px solid rgba(76,175,80,0.5)",
          }}
        />
      )}
      <motion.div
        animate={{ width: `${Math.min(progress, 100)}%` }}
        transition={{ duration: 0.1 }}
        style={{
          height: "100%",
          background: color,
          borderRadius: "5px",
          position: "relative",
          zIndex: 1,
        }}
      />
    </div>
  </div>
);

// Konstanta untuk semua bahan
const ALL_INGREDIENTS = [
  "coffee",
  "water",
  "milk",
  "cream",
  "chocolate",
  "caramel",
  "whiskey",
  "ice_cream",
];

// ===== MAIN COMPONENT =====
const PreparationMiniGame = ({ orderId, onComplete, onCancel }: Props) => {
  const currentOrders = useGameStore((state) => state.currentOrders);
  const order = currentOrders.find((o) => o.id === orderId);

  const [timeLeft, setTimeLeft] = useState(60);
  const [phase, setPhase] = useState<"select" | "prepare" | "complete">(
    "select",
  );
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [ingredientError, setIngredientError] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [showInstructions, setShowInstructions] = useState(true);

  // Step states
  const [grindProgress, setGrindProgress] = useState(0);
  const [isGrinding, setIsGrinding] = useState(false);
  const [brewProgress, setBrewProgress] = useState(0);
  const [isBrewing, setIsBrewing] = useState(false);
  const [steamProgress, setSteamProgress] = useState(0);
  const [isSteaming, setIsSteaming] = useState(false);
  const [targetValue, setTargetValue] = useState({ start: 60, end: 80 });
  const [prepError, setPrepError] = useState<string | null>(null);

  const [isMouseDown, setIsMouseDown] = useState(false);

  // Refs
  const intervalsRef = useRef<number[]>([]);
  const grindProgressRef = useRef(0);
  const brewProgressRef = useRef(0);
  const steamProgressRef = useRef(0);
  const brewHoldingRef = useRef(false);
  const steamHoldingRef = useRef(false);
  const isMountedRef = useRef(true);

  const steps = order?.recipe.steps || ["grind", "brew"];
  const currentStep = steps[currentStepIndex] || "brew";
  const isComplete = currentStepIndex >= steps.length;

  const stepInfo: Record<
    string,
    { label: string; emoji: string; color: string; description: string }
  > = {
    grind: {
      label: "Grind Coffee",
      emoji: "🫘",
      color: "#E67E22",
      description: "Click grinder when needle hits green zone",
    },
    brew: {
      label: "Brew Coffee",
      emoji: "☕",
      color: "#A0522D",
      description: "Hold & release in green zone (40-80%)",
    },
    steam: {
      label: "Steam Milk",
      emoji: "🥛",
      color: "#3498DB",
      description: "Hold & release in green zone (55-78°C)",
    },
    add_cream: {
      label: "Add Cream",
      emoji: "🍦",
      color: "#F39C12",
      description: "Add whipped cream",
    },
    add_chocolate: {
      label: "Add Chocolate",
      emoji: "🍫",
      color: "#6C3483",
      description: "Add chocolate",
    },
    add_caramel: {
      label: "Add Caramel",
      emoji: "🍯",
      color: "#D35400",
      description: "Add caramel syrup",
    },
    add_whiskey: {
      label: "Add Whiskey",
      emoji: "🥃",
      color: "#A04000",
      description: "Add Irish whiskey",
    },
    add_ice_cream: {
      label: "Add Ice Cream",
      emoji: "🍨",
      color: "#1ABC9C",
      description: "Add ice cream",
    },
  };

  const currentInfo = stepInfo[currentStep] || {
    label: currentStep,
    emoji: "✨",
    color: "#666",
    description: "",
  };

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onComplete(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onComplete]);

  // Cleanup
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      intervalsRef.current.forEach(window.clearInterval);
      intervalsRef.current = [];
    };
  }, []);

  // ===== INGREDIENT SELECTION =====
  const handleSelectIngredient = (ingredient: string) => {
    const allRequiredIngredients = order?.recipe.ingredients || [];

    if (allRequiredIngredients.includes(ingredient)) {
      if (!selectedIngredients.includes(ingredient)) {
        const newSelected = [...selectedIngredients, ingredient];
        setSelectedIngredients(newSelected);
        setIngredientError(null);

        if (newSelected.length === allRequiredIngredients.length) {
          setTimeout(() => {
            setPhase("prepare");
            setShowInstructions(true);
          }, 500);
        }
      }
    } else {
      setIngredientError(`❌ ${ingredient.replace(/_/g, " ")} is not needed!`);
      setTimeout(() => setIngredientError(null), 1500);
    }
  };

  // ===== PREPARATION FUNCTIONS =====
  const completeCurrentStep = () => {
    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];

    setCompletedSteps((prev) => [...prev, currentStep]);
    setCurrentStepIndex((prev) => prev + 1);

    setIsGrinding(false);
    setIsBrewing(false);
    setIsSteaming(false);

    setGrindProgress(0);
    setBrewProgress(0);
    setSteamProgress(0);

    grindProgressRef.current = 0;
    brewProgressRef.current = 0;
    steamProgressRef.current = 0;

    brewHoldingRef.current = false;
    steamHoldingRef.current = false;

    if (currentStepIndex + 1 >= steps.length) {
      setPhase("complete");
    }
  };

  // Grinding
  // ===== REF UNTUK SOUND GRINDING =====
  const grindAudioRef = useRef<HTMLAudioElement | null>(null);

  // ===== FUNGSI PUTAR SUARA GRINDING =====
  const playGrindSound = useCallback(() => {
    try {
      if (!grindAudioRef.current) {
        grindAudioRef.current = new Audio(
          "https://cdn.pixabay.com/audio/2022/03/09/audio_2466acd231.mp3",
        );
        grindAudioRef.current.volume = 0.3;
        grindAudioRef.current.loop = true; // Loop agar suara berulang selama grinding
      }

      grindAudioRef.current.currentTime = 0;
      grindAudioRef.current.play().catch((error) => {
        console.log("Grind sound play failed:", error);
      });
    } catch (error) {
      console.error("Error playing grind sound:", error);
    }
  }, []);

  // ===== FUNGSI STOP SUARA GRINDING =====
  const stopGrindSound = useCallback(() => {
    try {
      if (grindAudioRef.current) {
        grindAudioRef.current.pause();
        grindAudioRef.current.currentTime = 0;
      }
    } catch (error) {
      console.error("Error stopping grind sound:", error);
    }
  }, []);

  // ===== GRINDING - MODIFIKASI =====
  const startGrinding = useCallback(() => {
    if (isGrinding || !isMountedRef.current) return;

    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];

    // Putar suara grinding
    playGrindSound();

    const randomStart = () => 55 + Math.random() * 15;
    const randomEnd = (start: number) =>
      Math.min(start + 20 + Math.random() * 10, 95);

    const start = randomStart();
    setTargetValue({
      start,
      end: randomEnd(start),
    });

    setIsGrinding(true);
    setGrindProgress(0);
    grindProgressRef.current = 0;

    const interval = window.setInterval(() => {
      if (!isMountedRef.current) {
        window.clearInterval(interval);
        return;
      }

      grindProgressRef.current += 1.5 + Math.random() * 1;

      if (grindProgressRef.current >= 100) {
        grindProgressRef.current = 100;
        window.clearInterval(interval);
        setIsGrinding(false);
        stopGrindSound(); // Hentikan suara saat selesai
      }

      setGrindProgress(grindProgressRef.current);
    }, 50);

    intervalsRef.current.push(interval);
  }, [isGrinding, playGrindSound, stopGrindSound]);

  const stopGrinding = useCallback(() => {
    if (!isGrinding || !isMountedRef.current) {
      stopGrindSound(); // Pastikan suara berhenti
      return;
    }

    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];
    setIsGrinding(false);
    stopGrindSound(); // Hentikan suara saat di-stop

    const currentProgress = grindProgressRef.current;
    const target = targetValue;

    if (currentProgress >= target.start && currentProgress <= target.end) {
      completeCurrentStep();
    } else {
      setPrepError("❌ Missed the green zone! Try again.");
      setTimeout(() => setPrepError(null), 1500);
      setGrindProgress(0);
      grindProgressRef.current = 0;
      setTimeout(() => {
        if (isMountedRef.current && currentStep === "grind") {
          startGrinding();
        }
      }, 500);
    }
  }, [
    isGrinding,
    targetValue,
    completeCurrentStep,
    stopGrindSound,
    startGrinding,
  ]);

  // Brewing
  // ===== REF UNTUK SOUND BREWING =====
  const brewAudioRef = useRef<HTMLAudioElement | null>(null);

  // ===== FUNGSI PUTAR SUARA BREWING =====
  const playBrewSound = useCallback(() => {
    try {
      if (!brewAudioRef.current) {
        brewAudioRef.current = new Audio(
          "https://cdn.pixabay.com/audio/2022/03/09/audio_9236ccbb07.mp3",
        );
        brewAudioRef.current.volume = 0.3;
        brewAudioRef.current.loop = true; // Loop selama brewing
      }

      brewAudioRef.current.currentTime = 0;
      brewAudioRef.current.play().catch((error) => {
        console.log("Brew sound play failed:", error);
      });
    } catch (error) {
      console.error("Error playing brew sound:", error);
    }
  }, []);

  // ===== FUNGSI STOP SUARA BREWING =====
  const stopBrewSound = useCallback(() => {
    try {
      if (brewAudioRef.current) {
        brewAudioRef.current.pause();
        brewAudioRef.current.currentTime = 0;
      }
    } catch (error) {
      console.error("Error stopping brew sound:", error);
    }
  }, []);

  // ===== BREWING - MODIFIKASI =====
  const startBrewing = useCallback(() => {
    if (isBrewing || !isMountedRef.current) return;

    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];

    // Putar suara brewing
    playBrewSound();

    setIsBrewing(true);
    setBrewProgress(0);
    brewProgressRef.current = 0;
    brewHoldingRef.current = true;

    const interval = window.setInterval(() => {
      if (!isMountedRef.current) {
        window.clearInterval(interval);
        return;
      }

      if (!brewHoldingRef.current) {
        // Jika sudah di-release, stop interval
        return;
      }

      brewProgressRef.current += 2;

      if (brewProgressRef.current >= 100) {
        brewProgressRef.current = 100;
        window.clearInterval(interval);
        setIsBrewing(false);
        brewHoldingRef.current = false;
        stopBrewSound(); // Hentikan suara saat selesai

        if (brewProgressRef.current >= 40 && brewProgressRef.current <= 80) {
          completeCurrentStep();
        } else {
          setPrepError("❌ Missed the green zone! Try again.");
          setTimeout(() => setPrepError(null), 1500);
          setTimeout(() => {
            if (isMountedRef.current && currentStep === "brew") {
              setBrewProgress(0);
              brewProgressRef.current = 0;
            }
          }, 500);
        }
      }

      setBrewProgress(brewProgressRef.current);
    }, 60);

    intervalsRef.current.push(interval);
  }, [isBrewing, isMountedRef, playBrewSound, stopBrewSound]);

  const stopBrewing = useCallback(() => {
    if (!isMountedRef.current) {
      stopBrewSound(); // Pastikan suara berhenti
      return;
    }

    brewHoldingRef.current = false;

    // Hentikan semua interval
    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];

    const currentProgress = brewProgressRef.current;
    stopBrewSound(); // Hentikan suara saat di-stop

    if (currentProgress >= 40 && currentProgress <= 80 && currentProgress > 0) {
      setIsBrewing(false);
      completeCurrentStep();
    } else if (currentProgress > 0) {
      setIsBrewing(false);
      setPrepError("❌ Not in green zone! Try again.");
      setTimeout(() => setPrepError(null), 1500);
      setBrewProgress(0);
      brewProgressRef.current = 0;
    } else {
      // Jika progress 0, hanya reset state
      setIsBrewing(false);
    }
  }, [isMountedRef, stopBrewSound, completeCurrentStep]);

  // ===== REF UNTUK SOUND STEAMING =====
  const steamAudioRef = useRef<HTMLAudioElement | null>(null);

  // ===== FUNGSI PUTAR SUARA STEAMING =====
  const playSteamSound = useCallback(() => {
    try {
      if (!steamAudioRef.current) {
        steamAudioRef.current = new Audio(
          "https://cdn.pixabay.com/audio/2026/03/02/audio_bd8522f7e5.mp3",
        );
        steamAudioRef.current.volume = 0.3;
        steamAudioRef.current.loop = true; // Loop selama steaming
      }

      steamAudioRef.current.currentTime = 0;
      steamAudioRef.current.play().catch((error) => {
        console.log("Steam sound play failed:", error);
      });
    } catch (error) {
      console.error("Error playing steam sound:", error);
    }
  }, []);

  // ===== FUNGSI STOP SUARA STEAMING =====
  const stopSteamSound = useCallback(() => {
    try {
      if (steamAudioRef.current) {
        steamAudioRef.current.pause();
        steamAudioRef.current.currentTime = 0;
      }
    } catch (error) {
      console.error("Error stopping steam sound:", error);
    }
  }, []);

  // ===== STEAMING - MODIFIKASI =====
  const startSteaming = useCallback(() => {
    if (isSteaming || !isMountedRef.current) return;

    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];

    // Putar suara steaming
    playSteamSound();

    setIsSteaming(true);
    setSteamProgress(0);
    steamProgressRef.current = 0;
    steamHoldingRef.current = true;

    const interval = window.setInterval(() => {
      if (!isMountedRef.current) {
        window.clearInterval(interval);
        return;
      }

      if (!steamHoldingRef.current) {
        return;
      }

      steamProgressRef.current += 1.8;

      if (steamProgressRef.current >= 100) {
        steamProgressRef.current = 100;
        window.clearInterval(interval);
        setIsSteaming(false);
        steamHoldingRef.current = false;
        stopSteamSound(); // Hentikan suara saat selesai

        if (steamProgressRef.current >= 55 && steamProgressRef.current <= 78) {
          completeCurrentStep();
        } else {
          setPrepError("❌ Missed the green zone! Try again.");
          setTimeout(() => setPrepError(null), 1500);
          setTimeout(() => {
            if (isMountedRef.current && currentStep === "steam") {
              setSteamProgress(0);
              steamProgressRef.current = 0;
            }
          }, 500);
        }
      }

      setSteamProgress(steamProgressRef.current);
    }, 70);

    intervalsRef.current.push(interval);
  }, [isSteaming, isMountedRef, playSteamSound, stopSteamSound]);

  const stopSteaming = useCallback(() => {
    if (!isMountedRef.current) {
      stopSteamSound(); // Pastikan suara berhenti
      return;
    }

    steamHoldingRef.current = false;

    intervalsRef.current.forEach(window.clearInterval);
    intervalsRef.current = [];

    const currentProgress = steamProgressRef.current;
    stopSteamSound(); // Hentikan suara saat di-stop

    if (currentProgress >= 55 && currentProgress <= 78 && currentProgress > 0) {
      setIsSteaming(false);
      completeCurrentStep();
    } else if (currentProgress > 0) {
      setIsSteaming(false);
      setPrepError("❌ Wrong temperature! Try again.");
      setTimeout(() => setPrepError(null), 1500);
      setSteamProgress(0);
      steamProgressRef.current = 0;
    } else {
      setIsSteaming(false);
    }
  }, [isMountedRef, stopSteamSound, completeCurrentStep]);

  // Add-on
  const handleAddon = useCallback(() => {
    if (!isMountedRef.current) return;
    completeCurrentStep();
  }, [isMountedRef]);

  // ===== HANDLE ACTION =====
  const handleAction = () => {
    if (!isMountedRef.current) return;

    switch (currentStep) {
      case "grind":
        if (isGrinding) stopGrinding();
        else startGrinding();
        break;
      case "brew":
        if (isBrewing) stopBrewing();
        else startBrewing();
        break;
      case "steam":
        if (isSteaming) stopSteaming();
        else startSteaming();
        break;
      default:
        if (currentStep.startsWith("add_")) handleAddon();
        break;
    }
  };

  // ===== RENDER FUNCTIONS =====
  const renderIngredientSelection = () => {
    const allRequiredIngredients = order?.recipe.ingredients || [];
    const isComplete =
      selectedIngredients.length === allRequiredIngredients.length;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          padding: "1rem",
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: "1.5rem",
            height: "4rem",
          }}
        >
          <h3 style={{ margin: 0, color: "#2D2D2D" }}>
            📋 Select Ingredients for {order?.recipe.name}
          </h3>

          <div style={{ height: "1.5rem", marginTop: "0.5rem" }}>
            <AnimatePresence mode="wait">
              {ingredientError ? (
                <motion.p
                  key="error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    color: "#E74C3C",
                    fontSize: "0.9rem",
                    fontWeight: "bold",
                    margin: 0,
                  }}
                >
                  {ingredientError}
                </motion.p>
              ) : (
                <motion.p
                  key="count"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ color: "#8B7355", fontSize: "0.9rem", margin: 0 }}
                >
                  {selectedIngredients.length}/{allRequiredIngredients.length}{" "}
                  selected
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        <IngredientSelector
          ingredients={ALL_INGREDIENTS}
          selectedIngredients={selectedIngredients}
          onSelect={handleSelectIngredient}
        />

        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginTop: "1.5rem" }}
          >
            <div
              style={{
                background: "rgba(76,175,80,0.1)",
                padding: "0.8rem 1.5rem",
                borderRadius: "12px",
                color: "#4CAF50",
                fontWeight: "600",
              }}
            >
              ✅ All ingredients selected!
            </div>
          </motion.div>
        )}
      </div>
    );
  };

  const renderPreparation = () => {
    if (showInstructions) {
      return (
        <div style={{ textAlign: "center", padding: "1rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🔧</div>
          <h3 style={{ marginBottom: "0.5rem" }}>Ready to Prepare</h3>
          <p
            style={{
              color: "#8B7355",
              fontSize: "0.9rem",
              marginBottom: "1.5rem",
            }}
          >
            Follow the steps to make {order?.recipe.name}
          </p>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowInstructions(false)}
            style={{
              padding: "1rem 2rem",
              background: "linear-gradient(135deg, #D4A574, #B8855A)",
              color: "white",
              border: "none",
              borderRadius: "16px",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "700",
            }}
          >
            ▶️ Start Preparation
          </motion.button>
        </div>
      );
    }

    if (isComplete || phase === "complete") {
      return (
        <div style={{ textAlign: "center" }}>
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 0.6, repeat: 2 }}
            style={{ fontSize: "4rem" }}
          >
            ☕✨
          </motion.div>
          <h3 style={{ color: "#4CAF50", margin: "0.5rem 0" }}>Perfect!</h3>
          <p style={{ color: "#8B7355" }}>{order?.recipe.name} is ready!</p>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onComplete(true)}
            style={{
              padding: "1rem 2.5rem",
              background: "linear-gradient(135deg, #4CAF50, #388E3C)",
              color: "white",
              border: "none",
              borderRadius: "16px",
              cursor: "pointer",
              fontSize: "1.1rem",
              fontWeight: "700",
              marginTop: "1rem",
            }}
          >
            🎉 Serve Coffee!
          </motion.button>
        </div>
      );
    }

    // Add-on steps
    if (currentStep.startsWith("add_")) {
      const label = currentStep.replace("add_", "").replace(/_/g, " ");
      return (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
            {currentInfo.emoji}
          </div>
          <h4 style={{ color: currentInfo.color, margin: "0 0 0.5rem" }}>
            {currentInfo.label}
          </h4>
          <p
            style={{
              color: "#8B7355",
              fontSize: "0.9rem",
              marginBottom: "1.5rem",
            }}
          >
            {currentInfo.description}
          </p>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAddon}
            style={{
              padding: "1rem 2rem",
              background: currentInfo.color,
              color: "white",
              border: "none",
              borderRadius: "16px",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "700",
              boxShadow: `0 8px 25px ${currentInfo.color}40`,
            }}
          >
            {currentInfo.emoji} Add {label}
          </motion.button>
        </div>
      );
    }

    // Progress steps
    const progress =
      currentStep === "grind"
        ? grindProgress
        : currentStep === "brew"
          ? brewProgress
          : steamProgress;

    const isActive =
      currentStep === "grind"
        ? isGrinding
        : currentStep === "brew"
          ? isBrewing
          : isSteaming;

    const target =
      currentStep === "grind" ? targetValue : { start: 40, end: 80 };

    const isInGreenZone = progress >= target.start && progress <= target.end;

    return (
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
          {currentInfo.emoji}
        </div>
        <h4 style={{ color: currentInfo.color, margin: "0 0 0.5rem" }}>
          {currentInfo.label}
        </h4>
        <p
          style={{
            color: "#8B7355",
            fontSize: "0.85rem",
            marginBottom: "0.5rem",
          }}
        >
          {currentInfo.description}
        </p>

        {prepError && (
          <div
            style={{
              color: "#E74C3C",
              fontSize: "0.85rem",
              fontWeight: "bold",
              marginBottom: "0.5rem",
              padding: "0.3rem",
              background: "rgba(231,76,60,0.1)",
              borderRadius: "8px",
            }}
          >
            {prepError}
          </div>
        )}

        <ProgressBar
          progress={progress}
          color={
            isActive
              ? currentInfo.color
              : isInGreenZone && progress > 0
                ? "#4CAF50"
                : currentInfo.color
          }
          label="Progress"
          showTarget
          targetStart={target.start}
          targetEnd={target.end}
        />

        <div
          style={{
            fontSize: "0.85rem",
            fontWeight: "600",
            color: isActive
              ? currentInfo.color
              : isInGreenZone && progress > 0
                ? "#4CAF50"
                : "#8B7355",
            marginBottom: "0.5rem",
            padding: "0.3rem",
            borderRadius: "8px",
            background: isActive
              ? `${currentInfo.color}15`
              : isInGreenZone && progress > 0
                ? "rgba(76,175,80,0.1)"
                : "transparent",
          }}
        >
          {isActive && currentStep === "grind"
            ? `⏳ Grinding... ${Math.round(progress)}%`
            : isActive && (currentStep === "brew" || currentStep === "steam")
              ? `🔄 Holding... ${Math.round(progress)}%`
              : isInGreenZone && progress > 0
                ? "✅ In green zone! Click to complete."
                : progress > 0 && !isActive
                  ? `⏹️ Stopped at ${Math.round(progress)}% - try again!`
                  : "Click button below to start"}
        </div>

        {/* Tombol untuk Brew dan Steam - dengan onMouseDown/Up */}
        {(currentStep === "brew" || currentStep === "steam") && (
          <div style={{ width: "100%", marginTop: "0.5rem" }}>
            <motion.button
              whileHover={{ scale: isActive ? 1 : 1.03 }}
              whileTap={{ scale: isActive ? 0.98 : 0.97 }}
              onMouseDown={() => {
                // Mulai hold saat mouse ditekan
                if (!isActive) {
                  if (currentStep === "brew") startBrewing();
                  if (currentStep === "steam") startSteaming();
                }
              }}
              onMouseUp={() => {
                // Stop saat mouse dilepas
                if (isActive) {
                  if (currentStep === "brew") stopBrewing();
                  if (currentStep === "steam") stopSteaming();
                }
              }}
              onMouseLeave={() => {
                // Stop jika mouse keluar dari tombol
                if (isActive) {
                  if (currentStep === "brew") stopBrewing();
                  if (currentStep === "steam") stopSteaming();
                }
              }}
              style={{
                width: "100%",
                padding: "1rem",
                background: isActive
                  ? "linear-gradient(135deg, #E74C3C, #C0392B)"
                  : isInGreenZone && progress > 0
                    ? "linear-gradient(135deg, #4CAF50, #388E3C)"
                    : `linear-gradient(135deg, ${currentInfo.color}, ${currentInfo.color}CC)`,
                color: "white",
                border: "none",
                borderRadius: "16px",
                cursor: "pointer",
                fontSize: "1rem",
                fontWeight: "700",
                boxShadow: isActive
                  ? "0 4px 20px rgba(231,76,60,0.3)"
                  : isInGreenZone && progress > 0
                    ? "0 4px 20px rgba(76,175,80,0.3)"
                    : `0 4px 20px ${currentInfo.color}30`,
                transition: "all 0.2s",
                userSelect: "none",
              }}
            >
              {isActive
                ? `🔄 Release to Stop! (${Math.round(progress)}%)`
                : isInGreenZone && progress > 0
                  ? "✅ Click to Complete!"
                  : `▶️ Hold to Start ${currentInfo.label}`}
            </motion.button>

            {/* Petunjuk tambahan */}
            <div
              style={{
                marginTop: "0.3rem",
                fontSize: "0.7rem",
                color: "#8B7355",
                textAlign: "center",
              }}
            >
              {isActive
                ? "💡 Release mouse button to stop"
                : "💡 Press and hold to start"}
            </div>
          </div>
        )}

        {/* Tombol untuk Grinding - SATU SAJA! */}
        {currentStep === "grind" && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAction}
            style={{
              width: "100%",
              padding: "1rem",
              background: isActive
                ? "linear-gradient(135deg, #E74C3C, #C0392B)"
                : isInGreenZone && progress > 0
                  ? "linear-gradient(135deg, #4CAF50, #388E3C)"
                  : `linear-gradient(135deg, ${currentInfo.color}, ${currentInfo.color}CC)`,
              color: "white",
              border: "none",
              borderRadius: "16px",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "700",
              marginTop: "0.5rem",
              boxShadow: isActive
                ? "0 4px 20px rgba(231,76,60,0.3)"
                : isInGreenZone && progress > 0
                  ? "0 4px 20px rgba(76,175,80,0.3)"
                  : `0 4px 20px ${currentInfo.color}30`,
              transition: "all 0.2s",
            }}
          >
            {isActive
              ? `⏹️ Click to Stop! (${Math.round(progress)}%)`
              : isInGreenZone && progress > 0
                ? "✅ Click to Complete!"
                : `▶️ Start ${currentInfo.label}`}
          </motion.button>
        )}

        <div
          style={{
            marginTop: "0.5rem",
            fontSize: "0.7rem",
            color: "#8B7355",
            display: "flex",
            justifyContent: "center",
            gap: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          <span>
            🟢 Target: {target.start}% - {target.end}%
          </span>
          {isActive && (
            <span style={{ color: currentInfo.color, fontWeight: "bold" }}>
              ●{" "}
              {currentStep === "brew"
                ? "Brewing..."
                : currentStep === "steam"
                  ? "Steaming..."
                  : "Grinding..."}
            </span>
          )}
        </div>
      </div>
    );
  };

  if (!order) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>Order not found</p>
        <button onClick={onCancel}>Close</button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(145deg, #FFF8F0 0%, #F5F0EB 100%)",
        borderRadius: "28px",
        overflow: "hidden",
        boxShadow: "0 30px 100px rgba(0,0,0,0.3)",
        fontFamily: "'Inter', sans-serif",
        pointerEvents: "auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1.5rem 2rem",
          background: "rgba(255,255,255,0.7)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #D4A574, #B8855A)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
            }}
          >
            ☕
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>
              {order.recipe.name}
            </h2>
            <div style={{ fontSize: "0.8rem", color: "#8B7355" }}>
              👤 {order.customerName} • ⭐ +{order.score} pts
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              padding: "0.3rem 1rem",
              borderRadius: "20px",
              background:
                phase === "select"
                  ? "rgba(255,215,0,0.15)"
                  : phase === "complete"
                    ? "rgba(76,175,80,0.15)"
                    : "rgba(52,152,219,0.15)",
              color:
                phase === "select"
                  ? "#F39C12"
                  : phase === "complete"
                    ? "#4CAF50"
                    : "#3498DB",
              fontSize: "0.8rem",
              fontWeight: "600",
            }}
          >
            {phase === "select"
              ? "📋 Select"
              : phase === "complete"
                ? "✅ Complete"
                : "🔧 Prepare"}
          </div>

          {phase === "prepare" && (
            <div style={{ display: "flex", gap: "0.3rem" }}>
              {steps.map((step, i) => {
                const info = stepInfo[step];
                const isDone = i < currentStepIndex;
                const isActive = i === currentStepIndex;
                return (
                  <div
                    key={step}
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.7rem",
                      background: isDone
                        ? info?.color
                        : isActive
                          ? "rgba(255,255,255,0.8)"
                          : "rgba(0,0,0,0.05)",
                      border: `2px solid ${
                        isDone
                          ? info?.color
                          : isActive
                            ? info?.color
                            : "rgba(0,0,0,0.1)"
                      }`,
                      color: isDone
                        ? "white"
                        : isActive
                          ? info?.color
                          : "rgba(0,0,0,0.3)",
                    }}
                  >
                    {isDone ? "✓" : info?.emoji || "•"}
                  </div>
                );
              })}
            </div>
          )}

          <div
            style={{
              padding: "0.4rem 1rem",
              borderRadius: "20px",
              background:
                timeLeft <= 10 ? "rgba(231,76,60,0.1)" : "rgba(76,175,80,0.1)",
              color: timeLeft <= 10 ? "#E74C3C" : "#4CAF50",
              fontWeight: "700",
              fontSize: "0.9rem",
            }}
          >
            ⏱️ {timeLeft}s
          </div>
        </div>
      </div>

      {/* Main content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          padding: "1.5rem",
          gap: "1.5rem",
          minHeight: 0,
        }}
      >
        {/* 3D View */}
        <div
          style={{
            flex: 1,
            background: "linear-gradient(180deg, #FAF7F4 0%, #F0EBE3 100%)",
            borderRadius: "20px",
            overflow: "hidden",
            position: "relative",
            minHeight: "300px",
          }}
        >
          <Canvas camera={{ position: [0, 1, 5], fov: 50 }}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 10, 5]} intensity={1.5} />
            <pointLight position={[0, 3, 3]} intensity={0.8} color="#FFE0C0" />

            {phase === "select" && <CoffeeCup3D />}
            {currentStep === "grind" && phase === "prepare" && (
              <Grinder3D active={isGrinding} onStop={stopGrinding} />
            )}
            {currentStep === "brew" && phase === "prepare" && (
              <Brewer3D active={isBrewing} />
            )}
            {currentStep === "steam" && phase === "prepare" && (
              <Steamer3D active={isSteaming} />
            )}
            {(phase === "complete" || currentStep.startsWith("add_")) && (
              <mesh>
                <torusGeometry args={[1.5, 0.05, 16, 64]} />
                <meshStandardMaterial color="#D4A574" />
              </mesh>
            )}
          </Canvas>
        </div>

        {/* Controls Panel */}
        <div
          style={{
            width: "360px",
            display: "flex",
            flexDirection: "column",
            padding: "1.5rem",
            background: "rgba(255,255,255,0.4)",
            borderRadius: "20px",
            justifyContent: "center",
            overflow: "auto",
          }}
        >
          {phase === "select" && renderIngredientSelection()}
          {(phase === "prepare" || phase === "complete") && renderPreparation()}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "0.8rem 1.5rem",
          background: "rgba(255,255,255,0.5)",
          borderTop: "1px solid rgba(0,0,0,0.04)",
          fontSize: "0.75rem",
          color: "#8B7355",
          flexShrink: 0,
        }}
      >
        <span>🖱️ Select ingredients first, then prepare • SPACE to action</span>
        <button
          onClick={onCancel}
          style={{
            background: "none",
            border: "1px solid rgba(0,0,0,0.1)",
            color: "#8B7355",
            cursor: "pointer",
            fontSize: "0.8rem",
            padding: "0.3rem 1rem",
            borderRadius: "12px",
          }}
        >
          Cancel (ESC)
        </button>
      </div>
    </motion.div>
  );
};

export default PreparationMiniGame;
