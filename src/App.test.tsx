import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { fetchWeatherByCity, fetchWeatherByCoords } from './services/weatherApi';

vi.mock('./services/weatherApi', () => ({
  fetchWeatherByCity: vi.fn(),
  fetchWeatherByCoords: vi.fn(),
}));

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });
  it('searches city, saves location, refetches and removes it', async () => {
    vi.mocked(fetchWeatherByCity).mockResolvedValueOnce({
      name: 'Krasnoyarsk',
      country: 'Russia',
      latitude: 56.01,
      longitude: 92.85,
      units: 'metric',
      tempC: 10,
      code: 1,
      fetchedAt: 1000,
    });

    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'Krasnoyarsk');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(
      await screen.findByRole('heading', { name: /krasnoyarsk, russia/iu }),
    ).toBeInTheDocument();
    expect(screen.getByText('10°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save location/iu }));
    expect(screen.getByText(/— 10°C/u)).toBeInTheDocument();

    vi.mocked(fetchWeatherByCoords).mockResolvedValueOnce({
      tempC: 14,
      code: 2,
      fetchedAt: 2000,
    });

    await user.click(screen.getByRole('button', { name: /refetch/iu }));
    expect(await screen.findByText(/— 14°C/u)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('shows human-readable error message when search fails', async () => {
    vi.mocked(fetchWeatherByCity).mockRejectedValueOnce(new Error('City not found'));

    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'Nowhere');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
  });

  it('catches render errors in ErrorBoundary and recovers on reset', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /trigger error/iu }));
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);

    await user.click(screen.getByRole('button', { name: /try again/iu }));
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});
