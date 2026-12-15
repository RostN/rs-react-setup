import type { CurrentWeather, SavedLocation, Units } from '../types/weather';

export function createLocationId(latitude: number, longitude: number, units: Units): string {
  return `${latitude}_${longitude}_${units}`;
}

export function formatTemperature(tempC: number, units: Units): string {
  if (units === 'metric') {
    return `${Math.round(tempC)}°C`;
  }
  const tempF = Math.round((tempC * 9) / 5 + 32);
  return `${tempF}°F`;
}

export function removeLocation(list: SavedLocation[], id: string): SavedLocation[] {
  return list.filter((item) => item.id !== id);
}

export function addOrReplaceLocation(
  list: SavedLocation[],
  current: CurrentWeather,
): SavedLocation[] {
  const id = createLocationId(current.latitude, current.longitude, current.units);
  const newLocation: SavedLocation = {
    id,
    name: current.country ? `${current.name}, ${current.country}` : current.name,
    latitude: current.latitude,
    longitude: current.longitude,
    units: current.units,
    weather: {
      tempC: current.tempC,
      code: current.code,
      fetchedAt: current.fetchedAt,
    },
    status: 'success',
  };
  return [...removeLocation(list, id), newLocation];
}

export function setLocationLoading(list: SavedLocation[], id: string): SavedLocation[] {
  return list.map((item) =>
    item.id === id ? { ...item, status: 'loading', error: undefined } : item,
  );
}

export function setLocationSuccess(
  list: SavedLocation[],
  id: string,
  weather: { tempC: number; code: number; fetchedAt: number },
): SavedLocation[] {
  return list.map((item) =>
    item.id === id ? { ...item, status: 'success', weather, error: undefined } : item,
  );
}

export function setLocationError(
  list: SavedLocation[],
  id: string,
  error: string,
): SavedLocation[] {
  return list.map((item) => (item.id === id ? { ...item, status: 'error', error } : item));
}
