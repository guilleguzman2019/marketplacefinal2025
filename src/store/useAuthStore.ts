import { create } from "zustand";

interface AuthUser {
  id: number; // tu ejemplo muestra un número, antes era string
  name: string;
  email: string;
  image: string;
  role: "admin" | "owner" | "customer" | "CUSTOMER_OWNER";
  province: string;
}

interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  setProvince: (province: string) => void; // 👈 nueva función
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  // Setea el usuario completo
  setUser: (user) => set({ user }),

  // Actualiza solo la provincia dentro del user
  setProvince: (province) =>
    set((state) =>
      state.user ? { user: { ...state.user, province } } : state
    ),
}));

