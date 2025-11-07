"use client";

import { create } from "zustand";
import * as actions from "@/app/actions/address/address";

export interface Address {
  id: number;
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string | null;
  isDefault: boolean;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

interface AddressFormData {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  isDefault: boolean;
}

interface AddressState {
  addresses: Address[];
  loading: boolean;
  error: string | null;

  createAddress: (data: AddressFormData) => Promise<void>;
  updateAddress: (id: number, data: AddressFormData) => Promise<void>;
  deleteAddress: (id: number) => Promise<void>;
  setDefaultAddress: (id: number) => Promise<void>;

  setAddresses: (addresses: Address[]) => void;
}

export const useAddressesStore = create<AddressState>((set, get) => ({
  addresses: [],
  loading: false,
  error: null,

  setAddresses: (addresses) => set({ addresses }),


  createAddress: async (data) => {
    try {
      set({ loading: true });
      const newAddress = await actions.createAddressAction(data);
      set({ addresses: [newAddress, ...get().addresses], loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  updateAddress: async (id, data) => {
    try {
      set({ loading: true });
      const updated = await actions.updateAddressAction(id, data);
      set({
        addresses: get().addresses.map(a => a.id === id ? updated : a),
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  deleteAddress: async (id) => {
    try {
      set({ loading: true });
      await actions.deleteAddressAction(id);
      set({
        addresses: get().addresses.filter(a => a.id !== id),
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  setDefaultAddress: async (id) => {
    try {
      set({ loading: true });
      await actions.setDefaultAddressAction(id);
      set({
        addresses: get().addresses.map(a => ({
          ...a,
          isDefault: a.id === id
        })),
        loading: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  }
}));
