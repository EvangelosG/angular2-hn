import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('serves the app shell and visited API responses offline', async ({ page, context }) => {
  await page.goto('/news/1');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // The first load ran before the worker controlled the page; reload so API calls go through it.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await expect(page.getByRole('link', { name: 'news story 1', exact: true })).toBeVisible();
  await page.goto('/item/1');
  await expect(page.getByText('First comment')).toBeVisible();

  // context.setOffline also blocks navigations the service worker would answer, so drop every
  // network request instead (in Chromium this also covers requests made by the service worker).
  await context.route('**/*', (route) => route.abort('internetdisconnected'));

  await page.goto('/news/1');
  await expect(page.getByRole('link', { name: 'news story 1', exact: true })).toBeVisible();
  await page.goto('/item/1');
  await expect(page.getByText('First comment')).toBeVisible();

  await page.goto('/show/1');
  await expect(page.getByRole('alert')).toContainText('Could not load show stories.');
});
