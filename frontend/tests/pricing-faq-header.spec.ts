import { test, expect, type Page } from '@playwright/test';

/**
 * Packages page (brand colors, riyal symbol, hover details, comparison matrix), categorized FAQ,
 * header icon order and the single floating language button. Runs against QA_BASE_URL (default: the local frontend).
 */
const base = process.env.QA_BASE_URL || 'http://localhost:3000';

const member = { id: 'u-demo-0000-0000-0000-000000000001', name: 'Demo Member', email: 'demo@example.com', role: 'individual', hasActivePass: false, walletBalance: 0 };

async function openPage(page: Page, path: string, lang: 'ar' | 'en', user?: unknown) {
  await page.context().addCookies([{ name: 'cp_lang', value: lang, url: base }]);
  await page.goto(`${base}/`);
  await page.evaluate(([l, u]) => {
    localStorage.clear();
    localStorage.setItem('cp_lang', l as string);
    if (u) localStorage.setItem('cp_currentUser', JSON.stringify(u));
  }, [lang, user]);
  await page.goto(`${base}${path}`);
  await page.waitForLoadState('networkidle').catch(() => undefined);
}

for (const lang of ['ar', 'en'] as const) {
  test.describe(`packages page (${lang})`, () => {
    test('prices use the riyal symbol, and the cards show only the essentials', async ({ page }) => {
      await openPage(page, '/pricing', lang);
      const cards = page.locator('article');
      await expect(cards).toHaveCount(3);

      // every price is the symbol (an inline SVG) next to the figure: no "SAR 1,500" text
      const symbols = page.locator('article svg[data-sar-symbol]');
      await expect(symbols).toHaveCount(3);
      expect(await page.evaluate(() => /SAR\s*\d|ر\.س\s*\d/.test(document.body.innerText))).toBe(false);

      // default state: three highlights per card, the other inclusions are hidden
      for (let i = 0; i < 3; i++) expect(await cards.nth(i).locator('ul > li').count()).toBe(3);
      // the cards are minimal: the full list lives in the comparison table, so no extra panel exists
      await expect(page.getByText(lang === 'ar' ? 'يشمل أيضًا' : 'Also included')).toHaveCount(0);
      await expect(page.locator('article button[aria-controls]')).toHaveCount(0);
    });

    test('the comparison table marks what is included and what is not, and highlights the recommended package', async ({ page }) => {
      await openPage(page, '/pricing', lang);
      const table = page.locator('table');
      await expect(table).toBeVisible();
      await expect(table.locator('thead th')).toHaveCount(4); // feature + three packages
      const included = lang === 'ar' ? 'مشمول' : 'Included';
      const notIncluded = lang === 'ar' ? 'غير مشمول' : 'Not included';
      expect(await table.getByText(included, { exact: true }).count()).toBeGreaterThan(5);
      expect(await table.getByText(notIncluded, { exact: true }).count()).toBeGreaterThan(5);
      // the private offices row is a cross in every package
      const row = table.locator('tbody tr').filter({ hasText: lang === 'ar' ? 'المكاتب الخاصة ضمن الباقة' : 'Private offices included in the pass' });
      await expect(row.getByText(notIncluded, { exact: true })).toHaveCount(3);
      // priority and quota rows carry values, not just marks
      await expect(table).toContainText(lang === 'ar' ? 'أولوية' : 'Priority');
      await expect(table).toContainText(lang === 'ar' ? '12 ساعة' : '12 Hours');
      // the recommended package has its own highlighted column header
      await expect(table.locator('thead th.border-t-brand-gold')).toHaveCount(1);
    });

    test('teams see their own two-package comparison', async ({ page }) => {
      await openPage(page, '/pricing', lang);
      await page.getByRole('button', { name: lang === 'ar' ? /الفرق والمؤسسات/ : /Teams/i }).click();
      await expect(page.locator('article')).toHaveCount(2);
      const table = page.locator('table');
      await expect(table.locator('thead th')).toHaveCount(3);
      await expect(table).toContainText(lang === 'ar' ? 'غير محدود*' : 'Unlimited*');
      await expect(page.getByText(lang === 'ar' ? 'الاستخدام العادل' : 'Fair use').last()).toBeVisible();
    });
  });
}

test.describe('packages page on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const lang of ['ar', 'en'] as const) {
    test(`no sideways page scroll, cards stay compact (${lang})`, async ({ page }) => {
      await openPage(page, '/pricing', lang);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      // the comparison table scrolls inside its own box
      expect(await page.locator('table').evaluate((t) => (t.parentElement as HTMLElement).scrollWidth > (t.parentElement as HTMLElement).clientWidth)).toBe(true);
    });
  }
});

for (const lang of ['ar', 'en'] as const) {
  test(`FAQ is grouped into categories (${lang})`, async ({ page }) => {
    await openPage(page, '/', lang);
    await page.locator('button[aria-haspopup="dialog"]').first().click();
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(5); // All + four categories
    const all = (await tabs.allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
    expect(all[0]).toContain(lang === 'ar' ? 'الكل' : 'All');
    expect(all[3]).toContain(lang === 'ar' ? 'الباقات والدفع' : 'Passes & billing');

    // "All" lists every question under its category heading
    const questions = page.locator('[role="tabpanel"] button[aria-expanded]');
    await expect(questions).toHaveCount(10);

    // a category filters the list
    await tabs.nth(3).click();
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    await expect(questions).toHaveCount(3);

    // the accordion still opens and closes
    await questions.first().click();
    await expect(questions.first()).toHaveAttribute('aria-expanded', 'true');
    await questions.first().click();
    await expect(questions.first()).toHaveAttribute('aria-expanded', 'false');

    // arrow keys move between tabs
    await tabs.nth(1).focus();
    await page.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  });
}

for (const lang of ['ar', 'en'] as const) {
  test(`header: cart, notifications and the account menu are side by side (${lang})`, async ({ page }) => {
    await openPage(page, '/pricing', lang, member);
    const header = page.locator('header');
    const box = async (name: RegExp) => (await header.getByRole('button', { name }).first().boundingBox())!;
    const cart = await box(/cart|سلة/i);
    const bell = await box(/notification|الإشعارات/i);
    const profile = await box(/profile|الملف/i);
    // same row, in reading order: cart, then notifications, then the account menu
    for (const b of [cart, bell, profile]) expect(Math.abs(b.y + b.height / 2 - (cart.y + cart.height / 2))).toBeLessThan(20);
    const centers = [cart, bell, profile].map((b) => b.x + b.width / 2);
    const increasing = centers[0] < centers[1] && centers[1] < centers[2];
    const decreasing = centers[0] > centers[1] && centers[1] > centers[2];
    expect(lang === 'ar' ? decreasing : increasing).toBe(true);
    // directly next to each other: the gaps between them are small
    const gap = (a: typeof cart, b: typeof cart) => Math.abs(a.x + a.width / 2 - (b.x + b.width / 2)) - (a.width + b.width) / 2;
    expect(gap(cart, bell)).toBeLessThan(16);
    expect(gap(bell, profile)).toBeLessThan(16);
    // the language buttons are gone from the header
    await expect(header.getByRole('group')).toHaveCount(0);
  });

  test(`one floating language button at the bottom-right corner (${lang})`, async ({ page }) => {
    await openPage(page, '/', lang);
    const toggle = page.getByTestId('language-toggle');
    await expect(toggle).toHaveCount(1);
    await expect(toggle).toHaveText(lang === 'ar' ? 'EN' : 'عربي');
    const vp = page.viewportSize()!;
    const b = (await toggle.boundingBox())!;
    expect(vp.width - (b.x + b.width)).toBeLessThanOrEqual(28); // the physical right edge, also in Arabic
    expect(vp.height - (b.y + b.height)).toBeLessThanOrEqual(28);
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang === 'ar' ? 'en' : 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'ltr' : 'rtl');
    await expect(toggle).toHaveText(lang === 'ar' ? 'عربي' : 'EN');
    // and it stays in the same corner after switching
    const b2 = (await toggle.boundingBox())!;
    expect(vp.width - (b2.x + b2.width)).toBeLessThanOrEqual(28);
  });
}
