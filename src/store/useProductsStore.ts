"use client";

import { create } from "zustand";
import * as productActions from "@/app/actions/product/product";
import type { Product, ProductFormData } from "@/app/actions/product/product";

interface ProductState {
  products: Product[];
  loading: boolean;

  setProducts: (products: Product[]) => void;
  createProduct: (data: ProductFormData) => Promise<void>;
  updateProduct: (id: number, data: Partial<ProductFormData>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
}

export const useProductsStore = create<ProductState>((set, get) => ({
  products: [],
  loading: false,

  setProducts: (products: Product[]) => set({ products }),


  createProduct: async (data) => {
    set({ loading: true });
    const newProduct = await productActions.createProductAction(data);
    set({ products: [...get().products, newProduct], loading: false });
  },

  updateProduct: async (id, data) => {
    set({ loading: true });
    const updated = await productActions.updateProductAction(id, data);
    set({
      products: get().products.map((p) => (p.id === id ? updated : p)),
      loading: false,
    });
  },

  deleteProduct: async (id) => {
    set({ loading: true });
    await productActions.deleteProductAction(id);
    set({ products: get().products.filter((p) => p.id !== id), loading: false });
  },
}));
