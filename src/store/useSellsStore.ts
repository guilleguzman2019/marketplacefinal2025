"use client";

import { create } from "zustand";

interface Sell {
  id: string;
  total: number;
}

interface SellsState {
  sells: Sell[];
  setSells: (sells: Sell[]) => void;
}

export const useSellsStore = create<SellsState>((set) => ({
  sells: [],
  setSells: (sells) => set({ sells }),
}));

