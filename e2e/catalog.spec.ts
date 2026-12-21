import { expect, test } from '@playwright/test';

const page1Characters = [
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

const page2Characters = [
  {
    ...page1Characters[0],
    id: 3,
    name: 'Summer Smith',
    gender: 'Female',
  },
];

test.describe('Character Catalog E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/character*', async (route) => {
      const url = new URL(route.request().url());

      if (url.pathname.endsWith('/character/1')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(page1Characters[0]),
        });
        return;
      }

      const nameFilter = url.searchParams.get('name');
      const pageParam = url.searchParams.get('page');

      if (nameFilter === 'Morty') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            info: { count: 1, pages: 1, next: null, prev: null },
            results: [page1Characters[1]],
          }),
        });
        return;
      }

      if (pageParam === '2') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            info: { count: 2, pages: 2, next: null, prev: 'page=1' },
            results: page2Characters,
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          info: { count: 2, pages: 2, next: 'page=2', prev: null },
          results: page1Characters,
        }),
      });
    });
  });

  test('paginates through character pages and syncs URL', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByText('Rick Sanchez')).toBeVisible();

    await page.getByRole('button', { name: /next/iu }).click();
    await expect(page).toHaveURL(/\/\?page=2$/u);
    await expect(page.getByText('Summer Smith')).toBeVisible();

    await page.getByRole('button', { name: /previous/iu }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByText('Rick Sanchez')).toBeVisible();
  });

  test('opens and closes character detail view while preserving page', async ({ page }) => {
    await page.goto('/?page=1');
    await page.getByRole('link', { name: /rick sanchez/iu }).click();

    await expect(page).toHaveURL(/\/character\/1\?page=1$/u);
    await expect(page.getByRole('heading', { name: /character details/iu })).toBeVisible();
    await expect(page.getByText('Earth (C-137)')).toBeVisible();

    await page.getByRole('link', { name: /close/iu }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('heading', { name: /character details/iu })).toBeHidden();
  });

  test('searches characters and resets pagination to page 1', async ({ page }) => {
    await page.goto('/?page=2');
    await expect(page.getByText('Summer Smith')).toBeVisible();

    await page.getByLabel(/search characters/iu).fill('Morty');
    await page.getByRole('button', { name: /search/iu }).click();

    await expect(page).toHaveURL(/\/\?page=1&search=Morty$/u);
    await expect(page.getByText('Morty Smith')).toBeVisible();
  });

  test('shows 404 page on unknown route and navigates back', async ({ page }) => {
    await page.goto('/unknown-page-xyz');
    await expect(page.getByRole('heading', { name: /404/iu })).toBeVisible();

    await page.getByRole('link', { name: /back to character catalog/iu }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByText('Rick Sanchez')).toBeVisible();
  });
});
