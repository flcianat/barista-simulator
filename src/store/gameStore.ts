import { create } from "zustand";
import type { CoffeeRecipe, GameState, Order } from "../types/game";

type GameScreen = "menu" | "playing" | "paused" | "gameover";

interface GameStore extends GameState {
  currentScreen: GameScreen;
  isMusicOn: boolean;
  isSoundOn: boolean;
  volume: number;

  // Game actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  quitToMenu: () => void;
  toggleMusic: () => void;
  toggleSound: () => void;
  setVolume: (volume: number) => void;

  // Gameplay actions
  addOrder: (order: Order) => void;
  completeOrder: (orderId: string) => void;
  selectRecipe: (recipe: CoffeeRecipe | null) => void;
  updateScore: (points: number) => void;
}

const initialState: GameState = {
  score: 0,
  money: 0,
  level: 1,
  currentOrders: [],
  completedOrders: [],
  selectedRecipe: null,
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,
  currentScreen: "menu",
  isMusicOn: true,
  isSoundOn: true,
  volume: 0.7,

  // Screen management
  startGame: () =>
    set({
      ...initialState,
      currentScreen: "playing",
    }),

  pauseGame: () => set({ currentScreen: "paused" }),

  resumeGame: () => set({ currentScreen: "playing" }),

  quitToMenu: () =>
    set({
      ...initialState,
      currentScreen: "menu",
    }),

  // Settings
  toggleMusic: () => set((state) => ({ isMusicOn: !state.isMusicOn })),

  toggleSound: () => set((state) => ({ isSoundOn: !state.isSoundOn })),

  setVolume: (volume) => set({ volume }),

  // Gameplay
  addOrder: (order) =>
    set((state) => ({
      currentOrders: [...state.currentOrders, order],
    })),

  completeOrder: (orderId) =>
    set((state) => {
      const order = state.currentOrders.find((o) => o.id === orderId);
      if (!order) return state;

      return {
        currentOrders: state.currentOrders.filter((o) => o.id !== orderId),
        completedOrders: [...state.completedOrders, order],
        score: state.score + 100,
        money: state.money + order.recipe.price,
        level: Math.floor((state.score + 100) / 500) + 1,
      };
    }),

  selectRecipe: (recipe) => set({ selectedRecipe: recipe }),

  updateScore: (points) =>
    set((state) => ({
      score: state.score + points,
      level: Math.floor((state.score + points) / 500) + 1,
    })),
}));
