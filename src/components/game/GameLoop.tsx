import { useEffect, useRef } from "react";
import { useGameStore } from "../../store/gameStore";
import { coffeeRecipes } from "../../utils/coffeeRecipes";
import type { Order } from "../../types/game";

const GameLoop = () => {
  const currentScreen = useGameStore((state) => state.currentScreen);
  const addOrder = useGameStore((state) => state.addOrder);
  const completeOrder = useGameStore((state) => state.completeOrder);
  const updateScore = useGameStore((state) => state.updateScore);

  const isRunningRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);
  const checkRef = useRef<number | null>(null);
  const orderHistoryRef = useRef<string[]>([]); // Track order history untuk variasi

  const customerNames = [
    "Alice",
    "Bob",
    "Charlie",
    "Diana",
    "Eve",
    "Frank",
    "Grace",
    "Henry",
    "Ivy",
    "Jack",
    "Karen",
    "Leo",
    "Mia",
    "Noah",
    "Olivia",
    "Paul",
    "Quinn",
    "Rachel",
    "Sarah",
    "Tom",
    "Uma",
    "Victor",
    "Wendy",
    "Xavier",
    "Yvonne",
    "Zack",
    "Luna",
    "Felix",
    "Iris",
    "Oscar",
  ];

  useEffect(() => {
    if (isRunningRef.current) {
      console.log("⚠️ Game loop already running");
      return;
    }

    if (currentScreen !== "playing") {
      return;
    }

    console.log("🎮 Game loop started");
    isRunningRef.current = true;

    const spawnOrder = () => {
      if (!isRunningRef.current) return;

      const state = useGameStore.getState();
      const maxOrders = Math.min(3 + Math.floor(state.level / 2), 8);

      if (state.currentOrders.length >= maxOrders) {
        return;
      }

      // ===== VARIASI MENU BERDASARKAN LEVEL =====
      let selectedRecipe;
      const level = state.level;

      // Level 1-3: Hanya Easy
      if (level <= 3) {
        const easyMenu = coffeeRecipes.filter((r) => r.difficulty === "easy");
        // Pastikan tidak selalu Espresso
        const weights = easyMenu.map((r) => {
          // Berikan bobot yang lebih rendah untuk Espresso agar bervariasi
          if (r.id === "espresso") return 0.5;
          if (r.id === "americano") return 1;
          if (r.id === "long_black") return 1;
          if (r.id === "espresso_macchiato") return 1.2;
          if (r.id === "ristretto") return 1.2;
          return 1;
        });

        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let random = Math.random() * totalWeight;
        let selectedIndex = 0;

        for (let i = 0; i < weights.length; i++) {
          random -= weights[i];
          if (random <= 0) {
            selectedIndex = i;
            break;
          }
        }

        selectedRecipe = easyMenu[selectedIndex] || easyMenu[0];
      }
      // Level 4-6: Easy + Medium
      else if (level <= 6) {
        // const available = coffeeRecipes.filter(
        //   (r) => r.difficulty === "easy" || r.difficulty === "medium",
        // );

        // 40% chance medium, 60% chance easy
        if (Math.random() < 0.4) {
          const mediumMenu = coffeeRecipes.filter(
            (r) => r.difficulty === "medium",
          );
          selectedRecipe =
            mediumMenu[Math.floor(Math.random() * mediumMenu.length)];
        } else {
          const easyMenu = coffeeRecipes.filter((r) => r.difficulty === "easy");
          selectedRecipe =
            easyMenu[Math.floor(Math.random() * easyMenu.length)];
        }
      }
      // Level 7+: Semua menu dengan variasi
      else {
        // const allMenus = coffeeRecipes;
        const random = Math.random();

        if (random < 0.25) {
          // 25% Easy
          const easyMenu = coffeeRecipes.filter((r) => r.difficulty === "easy");
          selectedRecipe =
            easyMenu[Math.floor(Math.random() * easyMenu.length)];
        } else if (random < 0.5) {
          // 25% Medium
          const mediumMenu = coffeeRecipes.filter(
            (r) => r.difficulty === "medium",
          );
          selectedRecipe =
            mediumMenu[Math.floor(Math.random() * mediumMenu.length)];
        } else {
          // 50% Hard
          const hardMenu = coffeeRecipes.filter((r) => r.difficulty === "hard");
          selectedRecipe =
            hardMenu[Math.floor(Math.random() * hardMenu.length)];
        }
      }

      // Fallback jika tidak ada selectedRecipe
      if (!selectedRecipe) {
        selectedRecipe = coffeeRecipes[0];
      }

      // Cegah order yang sama berturut-turut
      const lastOrders = orderHistoryRef.current.slice(-3);
      if (lastOrders.includes(selectedRecipe.id) && coffeeRecipes.length > 1) {
        // Coba cari menu lain
        const alternatives = coffeeRecipes.filter(
          (r) => !lastOrders.includes(r.id),
        );
        if (alternatives.length > 0) {
          selectedRecipe =
            alternatives[Math.floor(Math.random() * alternatives.length)];
        }
      }

      // Update history
      orderHistoryRef.current.push(selectedRecipe.id);
      if (orderHistoryRef.current.length > 20) {
        orderHistoryRef.current.shift();
      }

      const randomCustomer =
        customerNames[Math.floor(Math.random() * customerNames.length)];
      const timeLimit = Math.max(15000, 45000 - level * 2000);

      const newOrder: Order = {
        id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        recipe: selectedRecipe,
        customerName: randomCustomer,
        timeLimit: timeLimit,
        completed: false,
        score: 100 + level * 15,
      };

      console.log(
        `📋 New order: ${selectedRecipe.name} (${selectedRecipe.difficulty}) for ${randomCustomer} [Level ${level}]`,
      );
      addOrder(newOrder);
    };

    const checkTimeouts = () => {
      if (!isRunningRef.current) return;

      const state = useGameStore.getState();
      const now = Date.now();

      state.currentOrders.forEach((order) => {
        const timestamp = parseInt(order.id.split("-")[1]);
        const elapsed = now - timestamp;

        if (elapsed > order.timeLimit && !order.completed) {
          console.log(`⏰ Order expired: ${order.recipe.name}`);
          updateScore(-30);
          completeOrder(order.id);
        }
      });
    };

    const scheduleNextOrder = () => {
      if (!isRunningRef.current) return;

      const state = useGameStore.getState();
      const interval = Math.max(8000, 20000 - state.level * 1000);

      timeoutRef.current = window.setTimeout(
        () => {
          if (isRunningRef.current) {
            spawnOrder();
            scheduleNextOrder();
          }
        },
        interval + Math.random() * 5000,
      );
    };

    // Initial spawn
    const initialDelay = setTimeout(() => {
      if (isRunningRef.current) {
        // Spawn 2 orders awal dengan variasi
        spawnOrder();
        setTimeout(() => {
          if (isRunningRef.current) spawnOrder();
        }, 2000);
        scheduleNextOrder();
      }
    }, 3000);

    checkRef.current = window.setInterval(checkTimeouts, 1000);

    return () => {
      console.log("🎮 Game loop stopped");
      isRunningRef.current = false;

      clearTimeout(initialDelay);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (checkRef.current) {
        clearInterval(checkRef.current);
        checkRef.current = null;
      }
    };
  }, [currentScreen]);

  return null;
};

export default GameLoop;
