import { expect, test } from '@playwright/test';

const mockApiProducts = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 100.0,
    description: 'Everyday pack',
    category: 'men clothing',
    image: 'https://fakestoreapi.com',
  },
  {
    id: 2,
    title: 'Mens Casual T-Shirt',
    price: 25.5,
    description: 'Slim fit',
    category: 'men clothing',
    image: 'https://fakestoreapi.com',
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockApiProducts),
    });
  });

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('adds items to cart, changes quantity, and persists across navigation and reload', async ({
  page,
}) => {
  await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
  await expect(page.getByText('Fjallraven Backpack')).toBeVisible();

  const addButtons = page.getByRole('button', { name: /add to cart/iu });
  await addButtons.first().click();
  await addButtons.nth(1).click();

  await expect(page.getByLabel('Cart summary')).toContainText('Items: 2');
  await expect(page.getByLabel('Cart summary')).toContainText('Total: $125.50');

  // Navigate to Cart page
  await page.getByRole('link', { name: /cart \(2\)/iu }).click();
  await expect(page.getByRole('heading', { name: /shopping cart/iu })).toBeVisible();

  // Increment quantity of first item
  await page.getByRole('button', { name: /increase quantity of fjallraven backpack/iu }).click();
  await expect(page.getByLabel('Cart summary')).toContainText('Items: 3');
  await expect(page.getByLabel('Cart summary')).toContainText('Total: $225.50');

  // Reload page and verify persistence via localStorage
  await page.reload();
  await expect(page.getByLabel('Cart summary')).toContainText('Items: 3');
  await expect(page.getByLabel('Cart summary')).toContainText('Total: $225.50');

  // Navigate back to Catalog and verify badge persists
  await page.getByRole('link', { name: /catalog/iu }).click();
  await expect(page.getByText('In cart: 2')).toBeVisible();
});

test('toggles light and dark theme', async ({ page }) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /switch to dark theme/iu }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});
