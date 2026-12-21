import { type FormEvent, useEffect, useState } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router';
import { CharacterList } from '../components/CharacterList';
import { CharacterSearchForm } from '../components/CharacterSearchForm';
import { fetchCharacters } from '../services/rickAndMortyApi';
import type { ApiInfo, Character } from '../types/character';

function parsePage(rawPage: string | null): number {
  if (!rawPage) return 1;
  const parsed = Math.trunc(Number(rawPage));
  return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

interface CatalogState {
  key: string;
  characters: Character[];
  pageInfo: ApiInfo | null;
  error: string | null;
}

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const rawPage = searchParams.get('page');
  const currentPage = parsePage(rawPage);
  const currentSearch = searchParams.get('search') ?? '';
  const requestKey = `${currentPage}::${currentSearch}`;

  const [syncedSearch, setSyncedSearch] = useState(currentSearch);
  const [searchInput, setSearchInput] = useState(currentSearch);
  const [state, setState] = useState<CatalogState | null>(null);

  if (syncedSearch !== currentSearch) {
    setSyncedSearch(currentSearch);
    setSearchInput(currentSearch);
  }

  useEffect(() => {
    if (rawPage !== String(currentPage)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(currentPage));
      setSearchParams(nextParams, { replace: true });
    }
  }, [rawPage, currentPage, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters(currentPage, currentSearch, controller.signal)
      .then((data) => {
        setState({ key: requestKey, characters: data.results, pageInfo: data.info, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load characters';
        setState({ key: requestKey, characters: [], pageInfo: null, error: message });
      });

    return () => controller.abort();
  }, [currentPage, currentSearch, requestKey]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextParams = new URLSearchParams();
    nextParams.set('page', '1');
    const trimmed = searchInput.trim();
    if (trimmed) nextParams.set('search', trimmed);
    setSearchParams(nextParams);
  };

  const handlePageChange = (targetPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(targetPage));
    setSearchParams(nextParams);
  };

  const isLoading = state?.key !== requestKey;
  const error = state?.key === requestKey ? state.error : null;
  const characters = state?.key === requestKey ? state.characters : [];
  const totalPages = state?.key === requestKey ? (state.pageInfo?.pages ?? 0) : 0;

  return (
    <div className="catalog-layout">
      <section className="catalog-list-section">
        <h1>Character Catalog</h1>
        <CharacterSearchForm
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={handleSearchSubmit}
        />
        {isLoading && <output>Loading characters...</output>}
        {!isLoading && error && <p role="alert">{error}</p>}
        {!isLoading && !error && characters.length === 0 && (
          <p>No characters found for your query.</p>
        )}
        {!isLoading && !error && characters.length > 0 && (
          <CharacterList
            characters={characters}
            searchQuery={location.search}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </section>
      <Outlet />
    </div>
  );
}
