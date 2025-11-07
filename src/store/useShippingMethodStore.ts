// store/useShippingMethodStore.ts
"use client";

import { create } from "zustand";
import * as shippingActions from "@/app/actions/methodShipping/shippingActions";

// 🔹 Tipos
export interface ShippingZoneRate {
  id: number;
  province: string;
  priceCents: number;
  shippingMethodId: number;
}

export interface StoreShippingMethod {
  id: number;
  storeId: number;
  type: "PICKUP" | "FREE" | "FLAT_RATE" | "CORREO_ARG" | "OCA";
  name: string;
  active: boolean;
  coverageType: "NATIONAL" | "REGIONAL";
  zones: ShippingZoneRate[];
  createdAt?: string;
  updatedAt?: string;
}

interface ShippingMethodState {
  methods: StoreShippingMethod[];
  loading: boolean;

  // Actions
  setMethodShipping: (methods: StoreShippingMethod[]) => void;

  addMethod: (data: Omit<StoreShippingMethod, "id">) => Promise<void>;
  updateMethod: (id: number, data: Partial<StoreShippingMethod>) => Promise<void>;
  removeMethod: (id: number) => Promise<void>;
}

export const useShippingMethodStore = create<ShippingMethodState>((set, get) => ({
  methods: [],
  loading: false,

  setMethodShipping: (methods) => set({ methods }),

  // 🔹 Crear método (con sus zonas incluidas)
  addMethod: async (data) => {
  try {
    const newMethod = await shippingActions.createMethod(data);
    set((state) => ({
      methods: [...state.methods, newMethod as StoreShippingMethod],
    }));
  } catch (error) {
    console.error("Error adding method:", error);
    throw error;
  }
  },

  updateMethod: async (id, data) => {
    try {
      const updated = await shippingActions.updateMethod(id, data);
      set((state) => ({
        methods: state.methods.map((m) =>
          m.id === id ? (updated as StoreShippingMethod) : m
        ),
      }));
    } catch (error) {
      console.error("Error updating method:", error);
      throw error;
    }
  },

  // 🔹 Eliminar método (y por ende sus zonas)
  removeMethod: async (id) => {
    try {
      await shippingActions.deleteMethod(id);
      set((state) => ({
        methods: state.methods.filter((m) => m.id !== id),
      }));
    } catch (error) {
      console.error("Error removing method:", error);
      throw error;
    }
  },
}));
