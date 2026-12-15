import { fetchWeatherByCity, fetchWeatherByCoords } from './weatherApi';

describe('weatherApi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('fetches city coordinates and current weather', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              { name: 'Krasnoyarsk', country: 'Russia', latitude: 56.01, longitude: 92.85 },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            current_weather: { temperature: 15, weathercode: 1 },
          }),
          { status: 200 },
        ),
      );

    const result = await fetchWeatherByCity('Krasnoyarsk', 'metric');
    expect(result.name).toBe('Krasnoyarsk');
    expect(result.tempC).toBe(15);
    expect(result.units).toBe('metric');
  });

  it('throws City not found when geocoding returns empty results', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ results: [] }), { status: 200 }),
    );

    await expect(fetchWeatherByCity('UnknownCity', 'metric')).rejects.toThrow('City not found');
  });

  it('throws error when forecast response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 500 }));

    await expect(fetchWeatherByCoords(56.01, 92.85)).rejects.toThrow(
      'Failed to fetch weather data',
    );
  });
});
