import {
  addOrReplaceLocation,
  createLocationId,
  formatTemperature,
  removeLocation,
  setLocationError,
  setLocationLoading,
  setLocationSuccess,
} from './locationHelpers';
import type { CurrentWeather } from '../types/weather';

describe('locationHelpers', () => {
  it('creates unique id from coordinates and units', () => {
    expect(createLocationId(56.01, 92.85, 'metric')).toBe('56.01_92.85_metric');
  });

  it('formats temperature in metric and imperial units', () => {
    expect(formatTemperature(20, 'metric')).toBe('20°C');
    expect(formatTemperature(20, 'imperial')).toBe('68°F');
  });

  it('adds location without duplicates and removes it by id', () => {
    const sample: CurrentWeather = {
      name: 'Krasnoyarsk',
      country: 'Russia',
      latitude: 56.01,
      longitude: 92.85,
      units: 'metric',
      tempC: 10,
      code: 1,
      fetchedAt: 1000,
    };
    const once = addOrReplaceLocation([], sample);
    const twice = addOrReplaceLocation(once, { ...sample, tempC: 12 });
    expect(twice).toHaveLength(1);
    expect(twice[0]?.weather?.tempC).toBe(12);

    expect(removeLocation(twice, twice[0]!.id)).toHaveLength(0);
  });

  it('updates location fetch lifecycle statuses', () => {
    const sample: CurrentWeather = {
      name: 'Krasnoyarsk',
      country: '',
      latitude: 56.01,
      longitude: 92.85,
      units: 'metric',
      tempC: 10,
      code: 1,
      fetchedAt: 1000,
    };
    const list = addOrReplaceLocation([], sample);
    const id = list[0]!.id;

    const loading = setLocationLoading(list, id);
    expect(loading[0]?.status).toBe('loading');

    const success = setLocationSuccess(loading, id, { tempC: 15, code: 2, fetchedAt: 2000 });
    expect(success[0]?.status).toBe('success');
    expect(success[0]?.weather?.tempC).toBe(15);

    const errored = setLocationError(success, id, 'Network error');
    expect(errored[0]?.status).toBe('error');
    expect(errored[0]?.error).toBe('Network error');
  });
});
