import type { CurrentWeather, Units } from '../types/weather';
interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current_weather?: {
    temperature: number;
    weathercode: number;
  };
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }
  const data = (await response.json()) as ForecastResponse;
  if (!data.current_weather) {
    throw new Error('Weather data is unavailable');
  }
  return {
    tempC: data.current_weather.temperature,
    code: data.current_weather.weathercode,
    fetchedAt: Date.now(),
  };
}
export async function fetchWeatherByCity(
  city: string,
  units: Units,
  signal?: AbortSignal,
): Promise<CurrentWeather> {
  const geoUrl =
    'https://' +
    'geocoding-api' +
    '.open-meteo' +
    `.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(geoUrl, { signal });
  if (!response.ok) {
    throw new Error('Failed to search city');
  }
  const data = (await response.json()) as GeocodingResponse;
  const location = data.results?.[0];
  if (!location) {
    throw new Error('City not found');
  }
  const weather = await fetchWeatherByCoords(location.latitude, location.longitude, signal);

  return {
    name: location.name,
    country: location.country ?? '',
    latitude: location.latitude,
    longitude: location.longitude,
    units,
    ...weather,
  };
}
