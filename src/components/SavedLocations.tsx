import type { SavedLocation } from '../types/weather';
import { formatTemperature } from '../utils/locationHelpers';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations yet.</p>;
  }

  return (
    <ul>
      {locations.map((location) => (
        <li key={location.id}>
          <strong>{location.name}</strong> ({location.units})
          {location.weather && (
            <span> — {formatTemperature(location.weather.tempC, location.units)}</span>
          )}
          {location.status === 'loading' && <span role="status"> Updating...</span>}
          {location.status === 'error' && location.error && (
            <span role="alert"> {location.error}</span>
          )}
          <button
            type="button"
            onClick={() => onRefetch(location.id)}
            disabled={location.status === 'loading'}
          >
            Refetch
          </button>
          <button type="button" onClick={() => onRemove(location.id)}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
