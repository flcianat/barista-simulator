import type { CoffeeRecipe } from "../types/game";

export const coffeeRecipes: CoffeeRecipe[] = [
  // ===== EASY MENU =====
  {
    id: "espresso",
    name: "Espresso",
    ingredients: ["coffee", "water"],
    preparationTime: 3000,
    price: 5,
    difficulty: "easy",
    emoji: "☕",
    steps: ["grind", "brew"],
  },
  {
    id: "americano",
    name: "Americano",
    ingredients: ["coffee", "water"],
    preparationTime: 4000,
    price: 6,
    difficulty: "easy",
    emoji: "☕",
    steps: ["grind", "brew"],
  },
  {
    id: "long_black",
    name: "Long Black",
    ingredients: ["coffee", "water"],
    preparationTime: 4000,
    price: 6,
    difficulty: "easy",
    emoji: "☕",
    steps: ["grind", "brew"],
  },
  {
    id: "ristretto",
    name: "Ristretto",
    ingredients: ["coffee", "water"],
    preparationTime: 3500,
    price: 5.5,
    difficulty: "easy",
    emoji: "☕",
    steps: ["grind", "brew"],
  },

  // ===== MEDIUM MENU =====
  {
    id: "latte",
    name: "Latte",
    ingredients: ["coffee", "milk"],
    preparationTime: 5000,
    price: 7,
    difficulty: "medium",
    emoji: "🥛",
    steps: ["grind", "brew", "steam"],
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    ingredients: ["coffee", "milk"],
    preparationTime: 7000,
    price: 8,
    difficulty: "medium",
    emoji: "☕",
    steps: ["grind", "brew", "steam"],
  },
  {
    id: "flat_white",
    name: "Flat White",
    ingredients: ["coffee", "milk"],
    preparationTime: 5500,
    price: 7.5,
    difficulty: "medium",
    emoji: "🥛",
    steps: ["grind", "brew", "steam"],
  },
  {
    id: "cortado",
    name: "Cortado",
    ingredients: ["coffee", "milk"],
    preparationTime: 5000,
    price: 7,
    difficulty: "medium",
    emoji: "☕",
    steps: ["grind", "brew", "steam"],
  },
  {
    id: "vienna_coffee",
    name: "Vienna Coffee",
    ingredients: ["coffee", "cream"],
    preparationTime: 6000,
    price: 8.5,
    difficulty: "medium",
    emoji: "🍦",
    steps: ["grind", "brew", "add_cream"],
  },

  // ===== HARD MENU =====
  {
    id: "mocha",
    name: "Mocha",
    ingredients: ["coffee", "milk", "chocolate"],
    preparationTime: 10000,
    price: 10,
    difficulty: "hard",
    emoji: "🍫",
    steps: ["grind", "brew", "steam", "add_chocolate"],
  },
  {
    id: "caramel_latte",
    name: "Caramel Latte",
    ingredients: ["coffee", "milk", "caramel"],
    preparationTime: 9000,
    price: 9.5,
    difficulty: "hard",
    emoji: "🍯",
    steps: ["grind", "brew", "steam", "add_caramel"],
  },
  {
    id: "irish_coffee",
    name: "Irish Coffee",
    ingredients: ["coffee", "whiskey", "cream"],
    preparationTime: 11000,
    price: 12,
    difficulty: "hard",
    emoji: "🥃",
    steps: ["grind", "brew", "add_whiskey", "add_cream"],
  },
  {
    id: "affogato",
    name: "Affogato",
    ingredients: ["coffee", "ice_cream"],
    preparationTime: 8000,
    price: 9,
    difficulty: "hard",
    emoji: "🍨",
    steps: ["grind", "brew", "add_ice_cream"],
  },
];

export const getMenuByLevel = (level: number): CoffeeRecipe[] => {
  const easyMenu = coffeeRecipes.filter((r) => r.difficulty === "easy");
  const mediumMenu = coffeeRecipes.filter((r) => r.difficulty === "medium");
  const hardMenu = coffeeRecipes.filter((r) => r.difficulty === "hard");

  if (level <= 3) return easyMenu;
  if (level <= 6) return [...easyMenu, ...mediumMenu];
  return [...easyMenu, ...mediumMenu, ...hardMenu];
};
