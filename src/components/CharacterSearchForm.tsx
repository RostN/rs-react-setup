import type { FormEvent } from 'react';

interface CharacterSearchFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function CharacterSearchForm({ value, onChange, onSubmit }: CharacterSearchFormProps) {
  return (
    <form onSubmit={onSubmit} className="search-form">
      <label htmlFor="character-search">Search characters</label>
      <input
        id="character-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="e.g. Rick"
      />
      <button type="submit">Search</button>
    </form>
  );
}
