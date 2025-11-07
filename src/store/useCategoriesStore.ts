"use client";
import { create } from "zustand";
import {
  fetchCategories,
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/app/actions/category/category";

import type { Category } from "@prisma/client";

interface CategoriesState {
  categories: Category[];
  loading: boolean;
  error?: string;

  // Métodos
  createCategory: (data: Omit<Category, "id">) => Promise<void>;
  updateCategory: (id: number, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  setCategories: (categories: Category[]) => void;
}

export const useCategoriesStore = create<CategoriesState>((set, get) => ({
  categories: [],
  loading: false,
  error: undefined,

  setCategories: (categories) => set({ categories }),


  createCategory: async (data) => {
    set({ loading: true, error: undefined });
    try {
      const newCategory = await createCategoryAction(data);
      set({
        categories: [...get().categories, newCategory],
        loading: false,
      });
    } catch (err) {
      set({ error: "Error al crear categoría", loading: false });
      console.error(err);
    }
  },

  updateCategory: async (id, data) => {
    set({ loading: true, error: undefined });
    try {
      const updated = await updateCategoryAction(id, data);
      set({
        categories: get().categories.map((c) =>
          c.id === id ? updated : c
        ),
        loading: false,
      });
    } catch (err) {
      set({ error: "Error al actualizar categoría", loading: false });
      console.error(err);
    }
  },

  deleteCategory: async (id) => {
    set({ loading: true, error: undefined });
    try {
      await deleteCategoryAction(id);
      set({
        categories: get().categories.filter((c) => c.id !== id),
        loading: false,
      });
    } catch (err) {
      set({ error: "Error al eliminar categoría", loading: false });
      console.error(err);
    }
  },
}));
