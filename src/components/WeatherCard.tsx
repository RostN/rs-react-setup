import type { CurrentWeather } from '../types/weather';
import { formatTemperature } from '../utils/locationHelpers';

interface WeatherCardProps {
  weather: CurrentWeather | null;
  isLoading: boolean;
  error: string | null;
  onSave: (weather: CurrentWeather) => void;
}

export function WeatherCard({ weather, isLoading, error, onSave }: WeatherCardProps) {
  if (isLoading) {
    return <p role="status">Loading weather...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!weather) {
    return <p>Search for a city to see the weather.</p>;
  }

  return (
    <section>
      <h2>
        {weather.name}
        {weather.country ? `, ${weather.country}` : ''}
      </h2>
      <p>{formatTemperature(weather.tempC, weather.units)}</p>
      <p>Weather code: {weather.code}</p>
      <button type="button" onClick={() => onSave(weather)}>
        Save location
      </button>
    </section>
  );
}
