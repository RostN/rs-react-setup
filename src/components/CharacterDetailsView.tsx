import type { Character } from '../types/character';

interface CharacterDetailsViewProps {
  character: Character;
}

export function CharacterDetailsView({ character }: CharacterDetailsViewProps) {
  return (
    <div className="detail-body">
      <img src={character.image} alt={character.name} width={200} height={200} />
      <h3>{character.name}</h3>
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
        <dt>Episodes</dt>
        <dd>{character.episode.length}</dd>
      </dl>
    </div>
  );
}
