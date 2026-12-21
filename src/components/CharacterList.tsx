import { Link } from 'react-router';
import type { Character } from '../types/character';

interface CharacterListProps {
  characters: Character[];
  searchQuery: string;
  currentPage: number;
  totalPages: number;
  onPageChange: (targetPage: number) => void;
}

export function CharacterList({
  characters,
  searchQuery,
  currentPage,
  totalPages,
  onPageChange,
}: CharacterListProps) {
  return (
    <>
      <ul className="character-list">
        {characters.map((character) => (
          <li key={character.id} className="character-card">
            <Link to={`/character/${character.id}${searchQuery}`}>
              <img src={character.image} alt={character.name} width={64} height={64} />
              <div>
                <strong>{character.name}</strong>
                <span>
                  {' '}
                  — {character.species} ({character.status})
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <nav aria-label="Pagination" className="pagination-controls">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={totalPages === 0 || currentPage >= totalPages}
        >
          Next
        </button>
      </nav>
    </>
  );
}
