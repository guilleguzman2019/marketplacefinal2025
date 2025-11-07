// store/useCartStore.ts
import { create } from "zustand";
import { 
  addToCartAction, 
  updateCartItemQuantityAction, 
  removeCartItemAction,
  clearCartAction
} from "@/app/actions/cart/cart";

interface CartItem {
  id: number;
  quantity: number;
  productId: number;
  variantId?: number;
  product: {
    id: number;
    title: string;
    slug: string;
    priceCents: number;
    currency: string;
    inStock: number;
    imagesJson: string[];
    store: {
      name: string;
      slug: string;
    };
  };
  variant?: {
    id: number;
    name: string;
    priceCents: number;
    attributes: any;
    images: string[];
  };
}

interface Cart {
  id: number;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}

// Carrito vacío por defecto
const emptyCart: Cart = {
  id: 0,
  items: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

interface CartState {
  cart: Cart;
  loading: boolean;

  setCart: (cart: Cart) => void;
  addItem: (productId: number, variantId?: number, quantity?: number) => Promise<void>;
  updateItemQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => void;
  setLoading: (loading: boolean) => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: emptyCart,
  loading: false,

  setCart: (cart) => set({ cart }),
  setLoading: (loading) => set({ loading }),


  addItem: async (productId, variantId, quantity = 1) => {
    set({ loading: true });
    try {
      const cartData = await addToCartAction(productId, variantId, quantity);
      set({ cart: cartData, loading: false });
    } catch (error) {
      console.error('Error adding item to cart:', error);
      set({ loading: false });
      throw error;
    }
  },

  updateItemQuantity: async (itemId, quantity) => {
    set({ loading: true });
    try {
      await updateCartItemQuantityAction(itemId, quantity);
      
      // Actualizar el estado local
      const { cart } = get();
      const updatedItems = cart.items.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      );
      set({ cart: { ...cart, items: updatedItems }, loading: false });
    } catch (error) {
      console.error('Error updating item quantity:', error);
      set({ loading: false });
      throw error;
    }
  },

  removeItem: async (itemId) => {
    set({ loading: true });
    try {
      await removeCartItemAction(itemId);
      
      // Actualizar el estado local
      const { cart } = get();
      const updatedItems = cart.items.filter(item => item.id !== itemId);
      set({ cart: { ...cart, items: updatedItems }, loading: false });
    } catch (error) {
      console.error('Error removing item:', error);
      set({ loading: false });
      throw error;
    }
  },

  clearCart: async () => {
    set({ loading: true });
    try {
      await clearCartAction(); // ← Llamar a la server action
      set({ cart: emptyCart, loading: false }); // ← Limpiar estado local
    } catch (error) {
      console.error('Error clearing cart:', error);
      set({ loading: false });
      throw error;
    }
  },
}));