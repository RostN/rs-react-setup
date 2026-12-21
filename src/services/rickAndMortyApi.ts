import type { Character, CharactersResponse } from '../types/character';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams();
  params.set('page', String(page));
  if (search.trim()) {
    params.set('name', search.trim());
  }

  const response = await fetch(`${BASE_URL}?${params.toString()}`, { signal });

  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!response.ok) {
    throw new Error(`Failed to load characters (status ${response.status})`);
  }

  return (await response.json()) as CharactersResponse;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, { signal });

  if (response.status === 404) {
    throw new Error('Character not found');
  }

  if (!response.ok) {
    throw new Error(`Failed to load character details (status ${response.status})`);
  }

  return (await response.json()) as Character;
}
