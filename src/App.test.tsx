import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { AppContent } from './App';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { setupStore } from './store/store';
import type { Product } from './types/shop';

const sampleProducts: Product[] = [
  {
    id: 101,
    title: 'Wireless Mouse',
    price: 25.0,
    description: 'Ergonomic mouse',
    category: 'electronics',
    image: 'https://example.com',
  },
  {
    id: 102,
    title: 'Mechanical Keyboard',
    price: 75.5,
    description: 'Tactile switches',
    category: 'electronics',
    image: 'https://example.com',
  },
];

function renderApp(initialEntries: string[] = ['/']) {
  const store = setupStore();
  return render(
    <Provider store={store}>
      <ThemeProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AppContent />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
}

function OrphanConsumer() {
  useTheme();
  return null;
}

describe('Mini-shop cart flows', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = '';
    vi.restoreAllMocks();
  });

  it('loads products, adds items to cart, persists across navigation, and updates quantities', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(sampleProducts),
    } as Response);

    renderApp(['/']);

    expect(screen.getByRole('status')).toHaveTextContent(/loading products/iu);
    expect(await screen.findByText('Wireless Mouse')).toBeInTheDocument();

    const addButtons = screen.getAllByRole('button', { name: /add to cart/iu });
    await user.click(addButtons[0]!);
    await user.click(addButtons[0]!);

    expect(screen.getByText('In cart: 2')).toBeInTheDocument();
    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $50.00')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /cart \(2\)/iu }));
    expect(screen.getByRole('heading', { name: /shopping cart/iu })).toBeInTheDocument();
    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /increase quantity of wireless mouse/iu }));
    expect(screen.getByText('Total: $75.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /decrease quantity of wireless mouse/iu }));
    expect(screen.getByText('Total: $50.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove wireless mouse from cart/iu }));
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });
});

describe('Mini-shop error handling', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows error state and retries fetching products', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: false, status: 503 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(sampleProducts),
      } as Response);

    renderApp(['/']);

    expect(await screen.findByRole('alert')).toHaveTextContent(/503/u);
    await user.click(screen.getByRole('button', { name: /retry/iu }));

    expect(await screen.findByText('Mechanical Keyboard')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('Mini-shop ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = '';
    vi.restoreAllMocks();
  });

  it('toggles light and dark theme via Context API', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(sampleProducts),
    } as Response);

    renderApp(['/']);

    const toggleButton = screen.getByRole('button', { name: /switch to dark theme/iu });
    await user.click(toggleButton);

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('mini-shop-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: /switch to light theme/iu }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('throws when useTheme is called outside ThemeProvider', () => {
    expect(() => render(<OrphanConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider',
    );
  });
});
