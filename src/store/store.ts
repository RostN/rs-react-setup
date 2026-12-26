import { combineReducers, configureStore } from '@reduxjs/toolkit';
import cartReducer, { saveCartToStorage } from './cartSlice';
import productsReducer from './productsSlice';

const rootReducer = combineReducers({
  products: productsReducer,
  cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function setupStore(preloadedState?: Partial<RootState>) {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
  });

  let previousCartItems = store.getState().cart.items;
  store.subscribe(() => {
    const currentCartItems = store.getState().cart.items;
    if (currentCartItems !== previousCartItems) {
      previousCartItems = currentCartItems;
      saveCartToStorage(currentCartItems);
    }
  });

  return store;
}

export const store = setupStore();
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
