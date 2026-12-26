import type { Product } from '../types/shop';
import {
  addToCart,
  decrementQuantity,
  incrementQuantity,
  loadCartFromStorage,
  removeFromCart,
  setCartItems,
} from './cartSlice';
import { fetchProducts } from './productsSlice';
import {
  selectCartDetailedItems,
  selectCartTotalCount,
  selectCartTotalPrice,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from './selectors';
import { setupStore } from './store';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 19.99,
    description: 'Durable backpack',
    category: 'bags',
    image: 'https://example.com',
  },
  {
    id: 2,
    title: 'T-Shirt',
    price: 10.5,
    description: 'Cotton t-shirt',
    category: 'clothing',
    image: 'https://example.com',
  },
];

describe('cartSlice and selectors', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('handles adding, incrementing, decrementing, and removing cart items', () => {
    const store = setupStore({
      products: { items: mockProducts, status: 'succeeded', error: null },
      cart: { items: [] },
    });

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartTotalCount(store.getState())).toBe(3);
    expect(selectCartTotalPrice(store.getState())).toBe(50.48);

    const detailed = selectCartDetailedItems(store.getState());
    expect(detailed).toHaveLength(2);
    expect(detailed[0]?.subtotal).toBe(39.98);

    store.dispatch(incrementQuantity(2));
    expect(selectCartTotalCount(store.getState())).toBe(4);

    store.dispatch(decrementQuantity(2));
    expect(selectCartTotalCount(store.getState())).toBe(3);

    store.dispatch(decrementQuantity(2));
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);

    store.dispatch(decrementQuantity(999));
    store.dispatch(removeFromCart(1));
    expect(store.getState().cart.items).toEqual([]);
  });
});

describe('cart persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists cart items to localStorage and safely parses stored data', () => {
    const store = setupStore();
    store.dispatch(addToCart(1));

    expect(loadCartFromStorage()).toEqual([{ productId: 1, quantity: 1 }]);

    localStorage.setItem('mini-shop-cart', 'invalid-json');
    expect(loadCartFromStorage()).toEqual([]);

    localStorage.setItem('mini-shop-cart', JSON.stringify({ not: 'an-array' }));
    expect(loadCartFromStorage()).toEqual([]);

    localStorage.setItem(
      'mini-shop-cart',
      JSON.stringify([{ productId: 2, quantity: 3 }, { invalid: true }]),
    );
    expect(loadCartFromStorage()).toEqual([{ productId: 2, quantity: 3 }]);

    store.dispatch(setCartItems([]));
    expect(loadCartFromStorage()).toEqual([]);
  });
});

describe('productsSlice', () => {
  it('handles fetchProducts thunk lifecycle (pending, fulfilled, rejected)', async () => {
    const store = setupStore();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    } as Response);

    await store.dispatch(fetchProducts());
    expect(selectProductsStatus(store.getState())).toBe('succeeded');
    expect(selectProducts(store.getState())).toEqual(mockProducts);
    expect(selectProductsError(store.getState())).toBeNull();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    await store.dispatch(fetchProducts());
    expect(selectProductsStatus(store.getState())).toBe('failed');
    expect(selectProductsError(store.getState())).toContain('500');
  });
});
