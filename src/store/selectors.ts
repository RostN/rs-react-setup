import { createSelector } from '@reduxjs/toolkit';
import type { CartProductDetail } from '../types/shop';
import type { RootState } from './store';

export const selectProducts = (state: RootState) => state.products.items;
export const selectProductsStatus = (state: RootState) => state.products.status;
export const selectProductsError = (state: RootState) => state.products.error;

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartTotalCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartDetailedItems = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products): CartProductDetail[] => {
    const productMap = new Map(products.map((product) => [product.id, product]));
    const result: CartProductDetail[] = [];

    for (const item of cartItems) {
      const product = productMap.get(item.productId);
      if (product) {
        const subtotal = Math.round(product.price * item.quantity * 100) / 100;
        result.push({
          ...product,
          quantity: item.quantity,
          subtotal,
        });
      }
    }

    return result;
  },
);

export const selectCartTotalPrice = createSelector([selectCartDetailedItems], (detailedItems) => {
  const totalCents = detailedItems.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0,
  );
  return totalCents / 100;
});
