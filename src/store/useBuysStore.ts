"use client";

import { create } from "zustand";

interface Buy {
  id: string;
  total: number;
}

interface BuysState {
  buys: Buy[];
  setBuys: (buys: Buy[]) => void;
}

export const useBuysStore = create<BuysState>((set) => ({
  buys: [],
  setBuys: (buys) => set({ buys }),
}));

