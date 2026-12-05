/**
 * Smoke tests: open every page at phone and desktop size and fail on the kinds of glitches
 * people actually spotted: crashes, sideways scrolling, overlapping buttons, "1 days".
 *
 *   npm run build && npm run test:pages
 */
import { expect, test, type Page } from '@playwright/test';

const ENROLLED = {
  state: {
    timeZone: 'UTC', activeRoadmapId: 'python-beginner',
    enrollments: { 'python-beginner': { roadmapId: 'python-beginner', startedOn: '2026-01-01', completedDayIds: [], completedTaskIds: [] } },
  },
  version: 4,
};

/** A player who has picked a track and finished (or skipped) the tour. */
async function seed(page: Page, { tour = 99 }: { tour?: number } = {}) {
  await page.addInitScript(([progress, tourStep]) => {
    if (sessionStorage.getItem('bb-seeded')) return; // only on the first page load of the test
    sessionStorage.setItem('bb-seeded', '1');
    localStorage.setItem('bitborne-progress', progress as string);
    localStorage.setItem('bitborne-settings', JSON.stringify({ state: { tour: tourStep }, version: 1 }));
  }, [JSON.stringify(ENROLLED), tour] as const);
}

/** Collects crashes and console errors while the page is used. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    // Noise that isn't ours: GPU warnings from software WebGL, offline CDN fetches in CI.
    if (/WebGL|GPU stall|GL_|Failed to load resource|net::ERR_/i.test(t)) return;
    errors.push(t);
  });
  return errors;
}

async function noSidewaysScroll(page: Page) {
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect(scroll, 'page scrolls sideways').toBeLessThanOrEqual(width + 1);
}

async function goodWording(page: Page) {
  const text = await page.locator('body').innerText();
  expect(text, 'singular/plural mistake').not.toMatch(/\b1 (days|tasks|coins|minutes|students|bosses)\b/);
}

const PAGES: { path: string; ready: string }[] = [
  { path: '/start/', ready: 'Choose your first island' },
  { path: '/compiler/', ready: 'Compiler' },
  { path: '/stats/', ready: 'Your progress' },
  { path: '/profile/', ready: 'Look & feel' },
  { path: '/teacher/', ready: 'Your classes' },
  { path: '/privacy/', ready: 'The short version' },
  { path: '/play/today/', ready: 'Python' },
  { path: '/library/', ready: 'Every coding idea' },
];

for (const { path, ready } of PAGES) {
  test(`${path} opens cleanly`, async ({ page }) => {
    await seed(page);
    const errors = watchErrors(page);
    await page.goto(path);
    await expect(page.getByText(ready, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(800);
    await noSidewaysScroll(page);
    await goodWording(page);
    expect(errors).toEqual([]);
  });
}

test('page content is visible before the JavaScript loads', async ({ request }) => {
  const html = await (await request.get('/stats/')).text();
  expect(html).not.toContain('opacity:0;transform:translateY(18px)');
});

test('village: map buttons and their labels never overlap', async ({ page }) => {
  await seed(page);
  const errors = watchErrors(page);
  await page.goto('/');
  const names = ['World map', 'Set sail', 'Shop', 'Turn left', 'Turn right'];
  for (const n of names) await expect(page.getByRole('button', { name: n, exact: true })).toBeVisible({ timeout: 30_000 });
  const boxes = await Promise.all(names.map(n => page.getByRole('button', { name: n, exact: true }).boundingBox()));
  const vw = page.viewportSize()!.width;
  boxes.forEach((b, i) => {
    expect(b, names[i]).not.toBeNull();
    expect(b!.x, `${names[i]} off the left edge`).toBeGreaterThanOrEqual(0);
    expect(b!.x + b!.width, `${names[i]} off the right edge`).toBeLessThanOrEqual(vw + 1);
  });
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i]!, b = boxes[j]!;
    const overlap = a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
    expect(overlap, `${names[i]} overlaps ${names[j]}`).toBe(false);
  }
  await noSidewaysScroll(page);
  await goodWording(page);
  expect(errors).toEqual([]);
});

test('village: the shop opens, refuses what you can’t afford, and closes', async ({ page }) => {
  await seed(page);
  await page.goto('/');
  // The 3D village can take over 30 s to load when several tests share a slow machine.
  await page.getByRole('button', { name: 'Shop', exact: true }).click({ timeout: 60_000 });
  const shop = page.getByRole('dialog', { name: 'Trading post' });
  await expect(shop).toBeVisible();
  await shop.getByRole('button', { name: /^Buy King/ }).click();
  await expect(shop.getByText(/You need \d+ more coins/)).toBeVisible();
  await shop.getByRole('button', { name: 'Close' }).click();
  await expect(shop).toBeHidden();
});

test('village: a new player gets the guided tour, and can skip it', async ({ page }) => {
  await seed(page, { tour: -1 });
  await page.goto('/');
  await expect(page.getByText('I’m Byte.', { exact: false })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await page.getByRole('button', { name: 'Skip tour' }).click();
  await expect(page.getByText('Step 1 of 5')).toBeHidden();
});

test('Byte answers a coding question offline', async ({ page }) => {
  await seed(page);
  await page.goto('/stats/');
  await page.getByRole('button', { name: /Chat with Byte/ }).click({ timeout: 20_000 });
  const box = page.getByPlaceholder('Ask Byte anything…');
  await box.fill('how do i reverse a list in python');
  await box.press('Enter');
  await expect(page.getByText('loot[::-1]', { exact: false })).toBeVisible({ timeout: 10_000 });
  // A specific problem gets the note written for it, not the general "Functions" card.
  await box.fill('why does my function print None at the end?');
  await box.press('Enter');
  await expect(page.getByText('print versus return', { exact: false })).toBeVisible({ timeout: 10_000 });
  // Long replies scroll the message list only: the panel keeps its header and input in place.
  const chat = page.getByRole('dialog', { name: 'Chat with Byte' });
  await page.waitForTimeout(800);
  expect(await chat.evaluate(e => e.scrollTop)).toBe(0);
  await expect(chat.getByRole('heading', { name: 'Byte' })).toBeInViewport();
});

test('Byte chats like a person: names, small talk and doubts', async ({ page }) => {
  await seed(page);
  await page.goto('/stats/');
  await page.getByRole('button', { name: /Chat with Byte/ }).click({ timeout: 20_000 });
  const box = page.getByPlaceholder('Ask Byte anything…');
  const say = async (text: string) => { await box.fill(text); await box.press('Enter'); };

  await say('Hi byte i am adi');
  await expect(page.getByText('Nice to meet you, Adi!', { exact: false })).toBeVisible({ timeout: 10_000 });
  await say('hey how are you');
  await expect(page.getByRole('button', { name: 'A bit tired' })).toBeVisible({ timeout: 10_000 });
  await say('i have a few doubts');
  await expect(page.getByText('One doubt at a time', { exact: false })).toBeVisible({ timeout: 10_000 });
  await say('what is a variable');
  await expect(page.getByText('labelled box', { exact: false })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText('I didn’t catch that', { exact: false })).toHaveCount(0);
});

test('Library: a topic opens with its theory, example and output', async ({ page }) => {
  await seed(page);
  const errors = watchErrors(page);
  await page.goto('/library/?lang=js');
  await expect(page.getByRole('tab', { name: /JavaScript/ })).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 });
  await page.getByRole('button', { name: /^Recursion/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Recursion', level: 1 })).toBeVisible();
  await expect(page.getByText('How it works')).toBeVisible();
  await expect(page.getByText('Lift off!').last()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try it in the Workshop' })).toBeVisible();
  await noSidewaysScroll(page);
  expect(errors).toEqual([]);
});
