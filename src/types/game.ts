// ✅ Pastikan semua type di-export dengan benar
export interface CoffeeRecipe {
  id: string;
  name: string;
  ingredients: string[];
  preparationTime: number;
  price: number;
  difficulty: "easy" | "medium" | "hard";
  emoji: string;
  steps: string[];
}

export interface Order {
  id: string;
  recipe: CoffeeRecipe;
  customerName: string;
  timeLimit: number;
  completed: boolean;
  score: number;
}

export interface GameState {
  score: number;
  money: number;
  level: number;
  currentOrders: Order[];
  completedOrders: Order[];
  selectedRecipe: CoffeeRecipe | null;
}

export interface Ingredient {
  name: string;
  amount: number;
  color: string;
}
