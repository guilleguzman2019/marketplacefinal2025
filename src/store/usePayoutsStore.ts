"use client";

import { create } from "zustand";

export interface Payout {
  id: number;
  storeId: number;
  storeOrderId?: number;
  amountCents: number;
  status: string;
  createdAt: Date;
  paidAt?: Date;
}

interface PayoutsState {
  payouts: Payout[];
  setPayouts: (payouts: Payout[]) => void;
}

export const usePayoutsStore = create<PayoutsState>((set) => ({
  payouts: [],
  
  setPayouts: (payouts) => set({ payouts }),

}));
