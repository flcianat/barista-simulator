import { create } from "zustand";
import type { CoffeeRecipe, GameState, Order } from "./game";

interface GameStore extends GameState {
  addOrder: (order: Order) => void;
  completeOrder: (orderId: string) => void;
  selectRecipe: (recipe: CoffeeRecipe | null) => void;
  updateScore: (points: number) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  score: 0,
  money: 0,
  level: 1,
  currentOrders: [],
  completedOrders: [],
  selectedRecipe: null,

  addOrder: (order) =>
    set((state) => ({
      currentOrders: [...state.currentOrders, order],
    })),

  completeOrder: (orderId) =>
    set((state) => ({
      currentOrders: state.currentOrders.filter((o) => o.id !== orderId),
      completedOrders: [
        ...state.completedOrders,
        state.currentOrders.find((o) => o.id === orderId)!,
      ],
      score: state.score + 100,
      money: state.money + 50,
    })),

  selectRecipe: (recipe) => set({ selectedRecipe: recipe }),

  updateScore: (points) => set((state) => ({ score: state.score + points })),

  resetGame: () =>
    set({
      score: 0,
      money: 0,
      level: 1,
      currentOrders: [],
      completedOrders: [],
      selectedRecipe: null,
    }),
}));
