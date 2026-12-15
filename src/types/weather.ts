export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export interface CurrentWeather {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  units: Units;
  tempC: number;
  code: number;
  fetchedAt: number;
}
