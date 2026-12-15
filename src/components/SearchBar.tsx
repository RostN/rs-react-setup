import type { FormEvent } from 'react';
import type { Units } from '../types/weather';

interface SearchBarProps {
  city: string;
  units: Units;
  isLoading: boolean;
  onCityChange: (value: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: (city: string, units: Units) => void;
}

export function SearchBar({
  city,
  units,
  isLoading,
  onCityChange,
  onUnitsChange,
  onSubmit,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = city.trim();
    if (trimmed) {
      onSubmit(trimmed, units);
    }
  };
  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city-input">City</label>
      <input
        id="city-input"
        type="text"
        value={city}
        onChange={(event) => onCityChange(event.target.value)}
        placeholder="Enter city..."
      />

      <label htmlFor="units-select">Units</label>
      <select
        id="units-select"
        value={units}
        onChange={(event) => onUnitsChange(event.target.value as Units)}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit" disabled={isLoading || !city.trim()}>
        Search
      </button>
    </form>
  );
}
