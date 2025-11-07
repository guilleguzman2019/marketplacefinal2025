"use client";

import { create } from "zustand";
import {
  updateReviewAction,
  deleteReviewAction,
  createReviewAction,
  type Review,
  type ReviewFormData
} from "@/app/actions/review/review";

interface ReviewState {
  reviews: Review[];
  loading: boolean;
  error: string | null;

  updateReview: (id: number, data: ReviewFormData) => Promise<void>;
  deleteReview: (id: number) => Promise<void>;
  createReview: (productId: number, data: ReviewFormData) => Promise<void>;
  setReviews: (reviews: Review[]) => void;
}

export const useReviewsStore = create<ReviewState>((set, get) => ({
  reviews: [],
  loading: false,
  error: null,

  setReviews: (reviews) => set({ reviews }),

  updateReview: async (id, data) => {
    try {
      set({ loading: true });
      const updated = await updateReviewAction(id, data);
      set({
        reviews: get().reviews.map(r =>
          r.id === id ? updated : r
        ),
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  deleteReview: async (id) => {
    try {
      set({ loading: true });
      await deleteReviewAction(id);
      set({
        reviews: get().reviews.filter(r => r.id !== id),
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  createReview: async (productId, data) => {
    try {
      set({ loading: true });
      const created = await createReviewAction(productId, data);
      set({
        reviews: [created, ...get().reviews],
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  }
}));
