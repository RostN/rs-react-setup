/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { fetchWeatherByCity, fetchWeatherByCoords } from './services/weatherApi';
import type { CurrentWeather, SavedLocation, Units } from './types/weather';
import {
  addOrReplaceLocation,
  removeLocation,
  setLocationError,
  setLocationLoading,
  setLocationSuccess,
} from './utils/locationHelpers';

export function WeatherDashboard() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [searchRequest, setSearchRequest] = useState<{
    city: string;
    units: Units;
    id: number;
  } | null>(null);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedLocations, setSavedLocations] = useLocalStorage<SavedLocation[]>(
    'weather-saved-locations',
    [],
  );
  const [shouldCrash, setShouldCrash] = useState(false);

  const savedLocationsRef = useRef(savedLocations);

  useEffect(() => {
    savedLocationsRef.current = savedLocations;
  }, [savedLocations]);

  if (shouldCrash) {
    throw new Error('Test crash triggered');
  }
  useEffect(() => {
    if (!searchRequest) return;

    const controller = new AbortController();

    fetchWeatherByCity(searchRequest.city, searchRequest.units, controller.signal)
      .then((result) => {
        setWeather(result);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setWeather(null);
        setError(err instanceof Error ? err.message : 'Failed to fetch weather');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [searchRequest]);

  const loadingIds = savedLocations
    .filter((loc) => loc.status === 'loading')
    .map((loc) => loc.id)
    .join(',');

  useEffect(() => {
    if (!loadingIds) return;

    const controller = new AbortController();
    const idsToFetch = loadingIds.split(',');

    for (const id of idsToFetch) {
      const target = savedLocationsRef.current.find((loc) => loc.id === id);
      if (!target) continue;

      fetchWeatherByCoords(target.latitude, target.longitude, controller.signal)
        .then((freshWeather) => {
          setSavedLocations((prev) => setLocationSuccess(prev, id, freshWeather));
        })
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'AbortError') return;
          const message = err instanceof Error ? err.message : 'Refetch failed';
          setSavedLocations((prev) => setLocationError(prev, id, message));
        });
    }

    return () => controller.abort();
  }, [loadingIds, setSavedLocations]);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar
        city={city}
        units={units}
        isLoading={isLoading}
        onCityChange={setCity}
        onUnitsChange={setUnits}
        onSubmit={(submittedCity, submittedUnits) => {
          setIsLoading(true);
          setError(null);
          setSearchRequest({ city: submittedCity, units: submittedUnits, id: Date.now() });
        }}
      />
      <WeatherCard
        weather={weather}
        isLoading={isLoading}
        error={error}
        onSave={(current) => setSavedLocations((prev) => addOrReplaceLocation(prev, current))}
      />
      <section>
        <h2>Saved Locations</h2>
        <SavedLocations
          locations={savedLocations}
          onRefetch={(id) => setSavedLocations((prev) => setLocationLoading(prev, id))}
          onRemove={(id) => setSavedLocations((prev) => removeLocation(prev, id))}
        />
      </section>
      <button type="button" onClick={() => setShouldCrash(true)}>
        Trigger error
      </button>
    </main>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <WeatherDashboard />
    </ErrorBoundary>
  );
}
