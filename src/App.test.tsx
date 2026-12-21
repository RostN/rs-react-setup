import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import type { Character, CharactersResponse } from './types/character';

const mockCharactersPage1: Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com',
    episode: ['ep1', 'ep2'],
    url: '',
    created: '2017-11-04T18:48:46.250Z',
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com',
    episode: ['ep1'],
    url: '',
    created: '2017-11-04T18:50:21.651Z',
  },
];

const mockCharactersPage2: Character[] = [
  {
    ...mockCharactersPage1[0],
    id: 3,
    name: 'Summer Smith',
    gender: 'Female',
  },
];

function createJsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Character Catalog App', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url.includes('/character/1')) {
        return Promise.resolve(createJsonResponse(mockCharactersPage1[0]));
      }
      if (url.includes('/character/999')) {
        return Promise.resolve(createJsonResponse({ error: 'Character not found' }, 404));
      }
      if (url.includes('name=unknowncharacter')) {
        return Promise.resolve(createJsonResponse({ error: 'There is nothing here' }, 404));
      }
      if (url.includes('name=Morty')) {
        const payload: CharactersResponse = {
          info: { count: 1, pages: 1, next: null, prev: null },
          results: [mockCharactersPage1[1]],
        };
        return Promise.resolve(createJsonResponse(payload));
      }
      if (url.includes('page=2')) {
        const payload: CharactersResponse = {
          info: { count: 2, pages: 2, next: null, prev: 'page=1' },
          results: mockCharactersPage2,
        };
        return Promise.resolve(createJsonResponse(payload));
      }

      const payload: CharactersResponse = {
        info: { count: 2, pages: 2, next: 'page=2', prev: null },
        results: mockCharactersPage1,
      };
      return Promise.resolve(createJsonResponse(payload));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the initial character list and renders pagination controls', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/loading characters/iu);
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText(/page 1 of 2/iu)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/iu })).toBeEnabled();
  });

  it('paginates forward and backward', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText('Rick Sanchez');
    await user.click(screen.getByRole('button', { name: /next/iu }));

    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    expect(screen.getByText(/page 2 of 2/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /previous/iu }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('filters characters by search query and resets page to 1', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/?page=2']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText('Summer Smith');

    const input = screen.getByLabelText(/search characters/iu);
    await user.clear(input);
    await user.type(input, 'Morty');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(screen.queryByText('Summer Smith')).not.toBeInTheDocument();
    expect(screen.getByText(/page 1 of 1/iu)).toBeInTheDocument();
  });

  it('handles empty search results cleanly', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText('Rick Sanchez');

    const input = screen.getByLabelText(/search characters/iu);
    await user.type(input, 'unknowncharacter');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/no characters found/iu)).toBeInTheDocument();
  });

  it('opens and closes the character detail panel via Outlet', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    const rickLink = await screen.findByRole('link', { name: /rick sanchez/iu });
    await user.click(rickLink);

    expect(await screen.findByRole('heading', { name: /character details/iu })).toBeInTheDocument();
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /close/iu }));
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: /character details/iu }),
      ).not.toBeInTheDocument();
    });
  });

  it('shows an error alert when detail fetch fails', async () => {
    render(
      <MemoryRouter initialEntries={['/character/999?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(/character not found/iu);
  });

  it('navigates to About page and renders 404 on unknown route', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /about character catalog/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react course/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /catalog/iu }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders 404 page for unknown routes and allows returning to catalog', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/some-non-existent-route']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /back to character catalog/iu }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });
});
