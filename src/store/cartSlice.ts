import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '../types/shop';

const CART_STORAGE_KEY = 'mini-shop-cart';

interface CartState {
  items: CartItem[];
}

export function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).productId === 'number' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

export function saveCartToStorage(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or security errors
  }
}

const initialState: CartState = {
  items: loadCartFromStorage(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<number>) {
      const existing = state.items.find((item) => item.productId === action.payload);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ productId: action.payload, quantity: 1 });
      }
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
    incrementQuantity(state, action: PayloadAction<number>) {
      const existing = state.items.find((item) => item.productId === action.payload);
      if (existing) {
        existing.quantity += 1;
      }
    },
    decrementQuantity(state, action: PayloadAction<number>) {
      const existing = state.items.find((item) => item.productId === action.payload);
      if (!existing) return;
      if (existing.quantity <= 1) {
        state.items = state.items.filter((item) => item.productId !== action.payload);
      } else {
        existing.quantity -= 1;
      }
    },
    setCartItems(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  setCartItems,
} = cartSlice.actions;

export default cartSlice.reducer;
