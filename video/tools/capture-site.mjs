// Captures the Arabic site, running locally, for the showcase film: full-page desktop shots and phone-size shots.
//   node video/tools/capture-site.mjs [explore ROLE]
// Needs the local stack (.claude launch configs backend-local and frontend-local on the Docker QA database), the team
// accounts from backend/scripts/team-accounts.json and QA_DATABASE_URL for planting sign-in codes. Writes video/captures/.
// Team accounts carry real mailboxes, so API responses are rewritten on the way to the page: every account shows a
// demo address and an Arabic display name instead. Nothing in the database changes.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'frontend/package.json'));
const {chromium} = require('@playwright/test');
const OUT = path.join(ROOT, 'video/captures');
const BASE = process.env.QA_BASE_URL || 'http://localhost:3000';
// A seeded venue with photos and several sections (SPACE_ID overrides)
const SPACE = process.env.SPACE_ID || '6a84839e-8285-47dd-a7f2-26200360415c';
const team = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/scripts/team-accounts.json'), 'utf8'));
const PERSONA = {
  superAdmin: ['admin@muttaka.sa', 'مدير المنصة'], partner: ['partner@muttaka.sa', 'مساحات الريادة'], hr: ['hr@muttaka.sa', 'سارة للموارد البشرية'],
  employee1: ['employee@muttaka.sa', 'خالد العتيبي'], employee2: ['employee2@muttaka.sa', 'فهد القحطاني'], individual: ['user@muttaka.sa', 'عبدالله الشهري']
};
// Real address and name -> demo address and name, applied to every API response body
const swaps = Object.entries(team.accounts).flatMap(([key, a]) => [[a.email, PERSONA[key][0]], ...(a.name ? [[a.name, PERSONA[key][1]]] : [])]);
// Seed names that read as test data
swaps.push(['Test Company Ltd', 'شركة الأفق للتقنية'], ['Test Partner Venues', 'مساحات الريادة'], ['مركز الشريك التجريبي', 'مركز الريادة للأعمال']);
const scrub = text => swaps.reduce((t, [from, to]) => t.split(from).join(to), text);
const plant = email => execFileSync('node', [path.join(ROOT, 'backend/tests/api-qa/plant-otp.mjs'), email, 'LOGIN'], {cwd: path.join(ROOT, 'backend/tests/api-qa'), encoding: 'utf8'}).trim();
const cooldown = email => { try { execFileSync('node', [path.join(ROOT, 'backend/tests/api-qa/plant-otp.mjs'), email, 'COOLDOWN'], {cwd: path.join(ROOT, 'backend/tests/api-qa')}); } catch { /* older helper */ } };

// Location allowed and set to Riyadh, so the spaces list sorts by distance instead of showing a refusal notice
const RIYADH = {geolocation: {latitude: 24.7136, longitude: 46.6753}, permissions: ['geolocation']};

async function session(browser, {mobile = false} = {}) {
  const context = await browser.newContext(mobile
    ? {viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ar-SA', ...RIYADH}
    : {viewport: {width: 1440, height: 900}, deviceScaleFactor: 1.5, locale: 'ar-SA', ...RIYADH});
  await context.addCookies([{name: 'cp_lang', value: 'ar', url: BASE}]);
  await context.addInitScript(() => { localStorage.setItem('cp_lang', 'ar'); });
  await context.route('**/api/**', async route => {
    // The dev server sometimes drops a connection while it compiles a route: try again, then let the request through as is
    let response;
    for (let tries = 0; !response && tries < 3; tries++) response = await route.fetch().catch(() => null);
    if (!response) return route.continue().catch(() => {});
    const type = response.headers()['content-type'] || '';
    if (!type.includes('json')) return route.fulfill({response});
    return route.fulfill({response, body: scrub(await response.text())});
  });
  const page = await context.newPage();
  // Hide the Next.js dev badge and anything that only exists in development
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style'); s.textContent = 'nextjs-portal{display:none!important}'; document.head.append(s);
  }));
  return {context, page};
}

const settle = async (page, ms = 1500) => { await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(ms); };
async function click(page, pattern) {
  const done = await page.evaluate(src => {
    const r = new RegExp(src);
    const b = [...document.querySelectorAll('button, a, [role=button], [role=tab]')].find(e => r.test((e.textContent || '').trim()) && e.offsetWidth > 0);
    b?.click(); return !!b;
  }, pattern);
  if (!done) throw Error('Nothing to click for /' + pattern + '/');
  await settle(page);
}

async function signIn(page, key) {
  const email = team.accounts[key].email;
  await page.goto(BASE + '/'); await settle(page);
  await click(page, '^(تسجيل الدخول)$');
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill(team.password);
  cooldown(email);
  await page.locator('button[type=submit]').click();
  const boxes = page.locator('input[autocomplete="one-time-code"], input[maxlength="1"]');
  await boxes.first().waitFor({timeout: 15000});
  const code = plant(email);
  for (let i = 0; i < 6; i++) await boxes.nth(i).fill(code[i]);
  await click(page, 'تحقق وتابع');
  await settle(page, 3500);
}

async function shoot(page, name, {full = true} = {}) {
  // Scroll the whole page first so lazy sections and images load, then return to the top
  if (full) {
    for (let y = 0, h = await page.evaluate(() => document.body.scrollHeight); y < h; y += 700) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(250); }
    await settle(page, 1500);
  }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
  // High-quality JPEG keeps small Arabic text readable at about half the size of PNG
  const file = path.join(OUT, name + '.jpg');
  await page.screenshot({path: file, type: 'jpeg', quality: 92, fullPage: full, animations: 'disabled'});
  console.log('captured', name);
}

async function explore(browser, key) {
  const {page, context} = await session(browser);
  if (key !== 'guest') await signIn(page, key);
  await shoot(page, 'explore-' + key, {full: false});
  console.log((await page.evaluate(() => [...document.querySelectorAll('button, a')].filter(e => e.offsetWidth > 0).map(e => (e.textContent || '').trim()).filter(Boolean))).join(' | '));
  await context.close();
}

// Closes a modal; going to / instead would show the landing page to a signed-in user
// The plans screen has no address of its own: open it from the site's menu (on phones, open the menu first)
async function pricing(page) {
  await page.goto(BASE + '/'); await settle(page, 2000);
  const pick = () => page.evaluate(() => {
    const b = [...document.querySelectorAll('header a, header button, nav a, nav button')].find(e => /الباقات|الأسعار/.test(e.textContent || '') && e.offsetWidth > 0);
    b?.click(); return !!b;
  });
  if (!(await pick())) {
    await page.evaluate(() => [...document.querySelectorAll('header button, nav button')].find(e => e.offsetWidth > 0 && !(e.textContent || '').trim())?.click());
    await page.waitForTimeout(800);
    if (!(await pick())) throw Error('No link to the plans screen');
  }
  await settle(page, 2500);
}
const reopen = async page => { await page.keyboard.press('Escape'); await page.waitForTimeout(800); };
const plans = {
  async individual(browser) {
    const {page, context} = await session(browser);
    await signIn(page, 'individual');
    await shoot(page, 'u-dashboard', {full: false});
    await click(page, '^إظهار تذكرة الدخول$'); await page.waitForTimeout(1200);
    await shoot(page, 'u-ticket', {full: false});
    await reopen(page); await click(page, '^شحن المحفظة$'); await page.waitForTimeout(1200);
    await shoot(page, 'u-wallet', {full: false});
    await reopen(page); await click(page, '^حجوزاتي$');
    await shoot(page, 'u-bookings');
    await context.close();
  },
  // The Universal Pass purchase: the plans as a signed-in member sees them, then the payment window of the monthly plan
  async checkout(browser) {
    const {page, context} = await session(browser);
    await signIn(page, 'individual');
    await pricing(page);
    await shoot(page, 'u-pricing', {full: false});
    const opened = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('button')].filter(b => b.offsetWidth > 0 && b.className.includes('py-3.5') && b.className.includes('w-full'));
      const monthly = cards.find(b => /شهري|الشهرية/.test(b.closest('div[class*="rounded"]')?.parentElement?.textContent || '')) || cards[1];
      monthly?.click(); return cards.map(b => b.textContent.trim());
    });
    console.log('plan buttons:', opened.join(' | '));
    await page.waitForTimeout(1500);
    await shoot(page, 'u-checkout', {full: false});
    await context.close();
  },
  async hr(browser) {
    const {page, context} = await session(browser);
    await signIn(page, 'hr');
    await shoot(page, 'c-dashboard');
    await click(page, '^الفريق$');
    await shoot(page, 'c-team');
    await context.close();
  },
  async partner(browser) {
    const {page, context} = await session(browser);
    await signIn(page, 'partner');
    await shoot(page, 'p-dashboard');
    await click(page, '^الحجوزات$');
    await shoot(page, 'p-bookings');
    await context.close();
  },
  async admin(browser) {
    const {page, context} = await session(browser);
    await signIn(page, 'superAdmin');
    await shoot(page, 'a-dashboard');
    await click(page, '^التقارير$');
    await shoot(page, 'a-reports');
    await context.close();
  },
  async guest(browser) {
    const {page, context} = await session(browser);
    await page.goto(BASE + '/'); await settle(page, 2500);
    await shoot(page, 'home');
    await page.goto(BASE + '/spaces'); await settle(page, 2500);
    await shoot(page, 'spaces');
    await page.goto(BASE + '/spaces/' + SPACE); await settle(page, 3000);
    await shoot(page, 'space');
    await pricing(page);
    await shoot(page, 'pricing');
    await context.close();
  },
  async mobile(browser) {
    const {page, context} = await session(browser, {mobile: true});
    for (const [name, url] of [['m-home', '/'], ['m-spaces', '/spaces']]) {
      await page.goto(BASE + url); await settle(page, 2500); await shoot(page, name, {full: false});
    }
    await page.goto(BASE + '/spaces/' + SPACE); await settle(page, 3000);
    await shoot(page, 'm-space', {full: false});
    await pricing(page);
    await shoot(page, 'm-pricing', {full: false});
    await context.close();
  }
};

const browser = await chromium.launch();
try {
  fs.mkdirSync(OUT, {recursive: true});
  if (process.argv[2] === 'explore') await explore(browser, process.argv[3] || 'guest');
  else for (const name of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(plans)) await plans[name](browser);
} finally { await browser.close(); }
