'use client';

import { create } from 'zustand';
import * as variantActions from '@/app/actions/product/productVariant';
import type { ProductVariant, ProductVariantFormData } from '@/app/actions/product/productVariant';

interface ProductVariantState {
  variants: ProductVariant[];
  loading: boolean;

  setVariants: (variants: ProductVariant[]) => void;
  createVariant: (data: ProductVariantFormData) => Promise<void>;
  updateVariant: (id: number, data: Partial<ProductVariantFormData>) => Promise<void>;
  deleteVariant: (id: number) => Promise<void>;
}

export const useProductVariantStore = create<ProductVariantState>((set, get) => ({
  variants: [],
  loading: false,

  setVariants: (variants: ProductVariant[]) => set({ variants }),


  createVariant: async (data: ProductVariantFormData) => {
    set({ loading: true });
    const newVariant = await variantActions.createVariantAction(data);
    set({ variants: [...get().variants, newVariant], loading: false });
  },

  updateVariant: async (id: number, data: Partial<ProductVariantFormData>) => {
    set({ loading: true });
    const updated = await variantActions.updateVariantAction(id, data);
    set({
      variants: get().variants.map((v) => (v.id === id ? updated : v)),
      loading: false,
    });
  },

  deleteVariant: async (id: number) => {
    set({ loading: true });
    await variantActions.deleteVariantAction(id);
    set({ variants: get().variants.filter((v) => v.id !== id), loading: false });
  },

}));
