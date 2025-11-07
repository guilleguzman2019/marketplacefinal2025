"use client";
import { create } from "zustand";
import {
  fetchStores as fetchStoresAction,
  createStoreAction,
  updateStoreAction,
  deleteStoreAction
} from "@/app/actions/store/store"; // tus server actions

import type { Store } from "@/app/actions/store/store";

interface StoresState {
  stores: Store[];
  loading: boolean;

  setStores: (stores: Store[]) => void;
  createStore: (data: Omit<Store, "id" | "slug">) => Promise<void>;
  updateStore: (id: number, data: Partial<Store>) => Promise<void>;
  deleteStore: (id: number) => Promise<void>;
}

export const useStoresStore = create<StoresState>((set, get) => ({
  stores: [],
  loading: false,

  setStores: (stores) => set({ stores }),


  createStore: async (data) => {
    set({ loading: true });
    const newStore = await createStoreAction(data);
    // Actualizamos el estado local sin refetch
    set({ stores: [...get().stores, newStore],loading: false,});
  },

  updateStore: async (id: number, data: Partial<Store>) => {
  set({ loading: true });
  const updated = await updateStoreAction(id, data);
  set({
    stores: get().stores.map((s) => (s.id === id ? updated : s)),
    loading: false,
  });
},

  deleteStore: async (id) => {
    set({ loading: true });
    await deleteStoreAction(id);
    // Filtramos localmente sin volver a llamar al servidor
    set({ stores: get().stores.filter((s) => s.id !== id), loading: false,
    });
  },
}));
