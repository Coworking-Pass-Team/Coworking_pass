import { test, expect, type Page } from '@playwright/test';
import { normalizeCurrency, translateMessageToArabic } from '../i18n/messages-registry';
import '../i18n/messages';

/**
 * Every price shows the Saudi Riyal sign (U+20C1, drawn by a one-glyph font built from the team's artwork),
 * never the letters "SAR" or the Arabic abbreviation "ر.س". Runs against QA_BASE_URL (default: the local frontend).
 */
const base = process.env.QA_BASE_URL || 'http://localhost:3000';
const SYMBOL = '⃁';

test.describe('currency text', () => {
  test('SAR in a message from the server becomes the riyal sign and is still translated', () => {
    const fromServer = 'Payment of SAR 150 received successfully.';
    expect(normalizeCurrency(fromServer)).toBe(`Payment of ‎${SYMBOL} 150 received successfully.`);
    const arabic = translateMessageToArabic(fromServer);
    expect(arabic).not.toBe(fromServer); // translated
    expect(arabic).not.toMatch(/SAR|ر\.س/);
    expect(arabic).toContain(SYMBOL);
    // already-normalized text is left alone
    expect(normalizeCurrency(normalizeCurrency(fromServer))).toBe(normalizeCurrency(fromServer));
  });
});

async function visit(page: Page, path: string, lang: 'ar' | 'en') {
  await page.context().addCookies([{ name: 'cp_lang', value: lang, url: base }]);
  await page.goto(`${base}/`);
  await page.evaluate((l) => { localStorage.clear(); localStorage.setItem('cp_lang', l); }, lang);
  await page.goto(`${base}${path}`);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(2500);
}

for (const lang of ['ar', 'en'] as const) {
  test(`prices show the riyal sign, not SAR or ر.س (${lang})`, async ({ page }) => {
    test.setTimeout(120_000); // five pages, each waiting for the catalogue
    for (const path of ['/', '/spaces', '/pricing']) {
      await visit(page, path, lang);
      const text = await page.evaluate(() => document.body.innerText);
      expect(text, `${path}: letters SAR`).not.toMatch(/\bSAR\b/);
      expect(text, `${path}: Arabic abbreviation`).not.toMatch(/ر\.س/);
      // prices are the sign as text, or (package prices) the same artwork as an inline SVG
      if (path !== '/') {
        const drawn = text.includes(SYMBOL) || (await page.locator('svg[data-sar-symbol]').count()) > 0;
        expect(drawn, `${path}: has the sign`).toBe(true);
      }
    }

    // a space's own page: open the first card of the catalogue
    await visit(page, '/spaces', lang);
    await page.locator('h3').first().click();
    await page.waitForTimeout(2500);
    const details = await page.evaluate(() => document.body.innerText);
    expect(details).not.toMatch(/\bSAR\b|ر\.س/);
    expect(details).toContain(SYMBOL);
  });

  test(`the riyal sign is drawn by the font, left of the figure (${lang})`, async ({ page }) => {
    await visit(page, '/spaces', lang);
    expect(await page.evaluate(() => document.fonts.check('16px SaudiRiyalSymbol', '⃁'))).toBe(true);
    // the glyph has its own width (the font loaded), and it sits to the left of the number next to it
    const placement = await page.evaluate(() => {
      const texts: Text[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = walker.nextNode())) texts.push(n as Text);
      for (let i = 0; i < texts.length; i++) {
        const sym = (texts[i].textContent || '').indexOf('\u20C1');
        if (sym < 0) continue;
        // the figure is in the same text node or in one of the next few
        for (let j = i; j < Math.min(i + 3, texts.length); j++) {
          const t = texts[j].textContent || '';
          const m = t.slice(j === i ? sym : 0).match(/\d[\d,]*/);
          if (!m) continue;
          const numStart = (j === i ? sym : 0) + (m.index ?? 0);
          const r = document.createRange();
          r.setStart(texts[i], sym); r.setEnd(texts[i], sym + 1);
          const rs = r.getBoundingClientRect();
          r.setStart(texts[j], numStart); r.setEnd(texts[j], numStart + m[0].length);
          const rn = r.getBoundingClientRect();
          if (rs.width > 0 && rn.width > 0) return { symbolWidth: rs.width, symbolLeftOfNumber: rs.left < rn.left };
        }
      }
      return null;
    });
    expect(placement).not.toBeNull();
    expect(placement!.symbolWidth).toBeGreaterThan(4);
    expect(placement!.symbolLeftOfNumber).toBe(true);
  });
}
