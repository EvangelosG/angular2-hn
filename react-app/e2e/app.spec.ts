import { expect, test } from '@playwright/test';

test.describe('feeds', () => {
  test('redirects / to /news/1 and lists 30 stories', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.locator('ol.feed-list > li')).toHaveCount(30);
    await expect(page.getByRole('link', { name: 'news story 1', exact: true })).toBeVisible();
  });

  for (const [label, type] of [
    ['new', 'newest'],
    ['show', 'show'],
    ['ask', 'ask'],
    ['jobs', 'jobs'],
  ]) {
    test(`header link "${label}" opens the ${type} feed`, async ({ page }) => {
      await page.goto('/news/1');
      await page.getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${type}/1$`));
      await expect(page.locator('ol.feed-list > li').first()).toContainText(`${type} story`);
    });
  }

  test('paginates with More and Prev', async ({ page, isMobile }) => {
    await page.goto('/news/1');
    await page.getByRole('link', { name: /More/ }).click();
    await expect(page).toHaveURL(/\/news\/2$/);
    await expect(page.locator('ol.feed-list')).toHaveAttribute('start', '31');
    await page.getByRole('link', { name: /More/ }).click();
    await expect(page).toHaveURL(/\/news\/3$/);
    await expect(page.locator('ol.feed-list > li')).toHaveCount(10);
    await expect(page.getByRole('link', { name: /More/ })).toHaveCount(0);
    await page.getByRole('link', { name: /Prev/ }).click();
    await expect(page).toHaveURL(/\/news\/2$/);
    if (!isMobile) {
      await expect(page.locator('ol.feed-list > li').first()).toContainText('news story 31');
    }
  });

  test('jobs feed shows the YC header and hides comment links', async ({ page }) => {
    await page.goto('/jobs/1');
    await expect(page.getByText(/funded by Y Combinator/)).toBeVisible();
    await expect(page.locator('ol.feed-list').getByText(/discuss|comments?$/)).toHaveCount(0);
  });
});

test.describe('item and user pages', () => {
  test('opens an item with its comment tree and collapses a thread', async ({ page, isMobile }) => {
    await page.goto('/ask/1');
    await page.getByRole('link', { name: 'ask story 3002', exact: true }).click();
    await expect(page).toHaveURL(/\/item\/3002$/);
    await expect(page.getByText('Item body text.')).toBeVisible();
    await expect(page.getByText('First comment')).toBeVisible();
    await expect(page.getByText('Nested reply')).toBeVisible();
    await expect(page.getByText(/Comment Deleted/)).toBeVisible();

    await page.getByRole('button', { name: '[-]' }).first().click();
    await expect(page.getByText('Nested reply')).toBeHidden();
    await page.getByRole('button', { name: '[+]' }).click();
    await expect(page.getByText('Nested reply')).toBeVisible();

    if (isMobile) {
      await page.getByRole('button', { name: 'Back' }).click();
      await expect(page).toHaveURL(/\/ask\/1$/);
    }
  });

  test('renders poll results', async ({ page }) => {
    await page.goto('/item/9000');
    await expect(page.getByText('React')).toBeVisible();
    await expect(page.getByText('30 points')).toBeVisible();
    await expect(page.locator('.pollBar').first()).toHaveAttribute('style', /width: 75%/);
  });

  test('shows an error for a missing item', async ({ page }) => {
    await page.goto('/item/404');
    await expect(page.getByRole('alert')).toContainText('Could not load item comments.');
  });

  test('navigates from a comment to the user profile', async ({ page }) => {
    await page.goto('/item/1');
    await page.getByRole('link', { name: 'alice' }).click();
    await expect(page).toHaveURL(/\/user\/alice$/);
    await expect(page.locator('.main-details .name')).toHaveText('alice');
    await expect(page.getByText('1234 ★')).toBeVisible();
    await expect(page.getByText('Created 20 years ago')).toBeVisible();
  });

  test('shows an error for an unknown user', async ({ page }) => {
    await page.goto('/user/ghost');
    await expect(page.getByRole('alert')).toContainText('Could not load user ghost.');
  });
});

test.describe('settings', () => {
  test('switches themes and persists them across reloads', async ({ page }) => {
    await page.goto('/news/1');
    const root = page.locator('[data-theme]');
    await expect(root).toHaveAttribute('data-theme', 'default');
    await expect(page.locator('#header')).toHaveCSS('background-color', 'rgb(185, 43, 39)');

    await page.getByAltText('Settings').click();
    await page.getByRole('radio', { name: 'Night' }).check();
    await expect(root).toHaveAttribute('data-theme', 'night');
    await expect(page.locator('#header')).toHaveCSS('background-color', 'rgb(38, 50, 56)');

    await page.getByRole('radio', { name: 'Black (AMOLED)' }).check();
    await expect(page.locator('#header')).toHaveCSS('background-color', 'rgb(0, 0, 0)');

    await page.reload();
    await expect(root).toHaveAttribute('data-theme', 'amoledblack');
  });

  test('follows the system dark scheme when no theme is saved', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark', serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/news/1');
    await expect(page.locator('[data-theme]')).toHaveAttribute('data-theme', 'night');
    await context.close();
  });

  test('applies font size, list spacing and new-tab links', async ({ page }) => {
    await page.goto('/news/1');
    await page.getByAltText('Settings').click();
    await page.getByRole('checkbox', { name: 'Open links in a new tab' }).check();
    await page.getByRole('spinbutton', { name: 'Font size:' }).fill('24');
    await page.getByRole('spinbutton', { name: 'List spacing:' }).fill('10');
    await page.getByRole('button', { name: 'Close settings' }).click();

    const title = page.getByRole('link', { name: 'news story 1', exact: true });
    await expect(title).toHaveCSS('font-size', '24px');
    await expect(title).toHaveAttribute('target', '_blank');
    await expect(page.locator('.item-block').first()).toHaveCSS('margin-bottom', '10px');
  });
});
