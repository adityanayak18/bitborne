/**
 * Every HTML / CSS task, checked in a real browser: the model answer must pass all of its preview
 * checks, and the starting code must fail at least one (or the task would already be solved).
 * Mirrors the checker in src/game/run/index.ts.
 */
import { expect, test, type Page } from '@playwright/test';
import { ROADMAPS } from '../src/game/content/catalog.ts';
import type { DomTest, WebContent } from '../src/game/content/types.ts';

const tasks = ROADMAPS.flatMap(r => r.days.flatMap(d => d.tasks.filter(t => t.content.type === 'web').map(t => ({ id: t.id, title: t.title, c: t.content as WebContent }))));

async function check(page: Page, html: string, css: string, tests: DomTest[]) {
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${html}</body></html>`);
  return page.evaluate((ts: DomTest[]) => {
    const norm = (s: unknown) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
    return ts.map(t => {
      let els: Element[] = [];
      try { els = Array.from(document.querySelectorAll(t.selector)); } catch { /* bad selector */ }
      let ok = t.count != null ? els.length === t.count : els.length > 0;
      let got = `${els.length} found`;
      if (ok && t.text != null) ok = els.some(el => norm(el.textContent).includes(norm(t.text)));
      if (ok && t.style) { got = getComputedStyle(els[0]).getPropertyValue(t.style[0]); ok = norm(got) === norm(t.style[1]); }
      if (ok && t.attr) { const a = els[0].getAttribute(t.attr[0]); ok = t.attr[1] === '*' ? !!(a && a.trim()) : a === t.attr[1]; got = String(a); }
      return { label: t.label, ok, got };
    });
  }, tests);
}

test('every HTML and CSS model answer passes its checks', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'checked once');
  await page.setViewportSize({ width: 420, height: 600 });
  expect(tasks.length, 'web tasks found').toBeGreaterThan(70);
  const failures: string[] = [];
  for (const { id, title, c } of tasks) {
    const solved = await check(page, c.edit === 'html' ? c.solution : c.html, c.edit === 'css' ? c.solution : c.css, c.tests);
    for (const r of solved) if (!r.ok) failures.push(`${id} "${title}": answer fails "${r.label}" (got ${r.got})`);
    const start = await check(page, c.html, c.css, c.tests);
    if (start.every(r => r.ok)) failures.push(`${id} "${title}": the starting code already passes`);
  }
  expect(failures, failures.join('\n')).toEqual([]);
});
