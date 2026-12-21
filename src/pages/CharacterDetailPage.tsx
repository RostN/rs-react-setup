import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { CharacterDetailsView } from '../components/CharacterDetailsView';
import { fetchCharacterById } from '../services/rickAndMortyApi';
import type { Character } from '../types/character';

interface DetailState {
  id: string;
  character: Character | null;
  error: string | null;
}

export function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<DetailState | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    fetchCharacterById(id, controller.signal)
      .then((data) => setState({ id, character: data, error: null }))
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load character details';
        setState({ id, character: null, error: message });
      });

    return () => controller.abort();
  }, [id]);

  const isLoading = Boolean(id) && state?.id !== id;
  const error = state && state.id === id ? state.error : null;
  const character = state && state.id === id ? state.character : null;

  return (
    <aside aria-label="Character details" className="detail-panel">
      <div className="detail-header">
        <h2>Character Details</h2>
        <Link to={`/?${searchParams.toString()}`} className="close-link">
          Close
        </Link>
      </div>
      {isLoading && <output>Loading character details...</output>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && character && <CharacterDetailsView character={character} />}
    </aside>
  );
}
