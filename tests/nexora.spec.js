const { test, expect } = require('@playwright/test');

const BASE = process.env.NEXORA_BASE_URL || 'https://nexora-q0l2.onrender.com';
const WIDTHS = [320, 360, 375, 390, 414, 430, 480, 560, 600, 620, 650, 760, 768, 820, 850, 900, 1024, 1280, 1366, 1440, 1600, 1920, 2560];

async function checkResponsive(page, path, label, languageSelector) {
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(60);
    const metrics = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    }));
    expect(metrics.document, label + ' horizontal overflow at ' + width + 'px').toBeLessThanOrEqual(width + 2);
    expect(metrics.body, label + ' body overflow at ' + width + 'px').toBeLessThanOrEqual(width + 2);
    if (languageSelector) {
      const toggle = page.locator(languageSelector);
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
      const hindiMetrics = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
      expect(hindiMetrics.document, label + ' Hindi horizontal overflow at ' + width + 'px').toBeLessThanOrEqual(width + 2);
      expect(hindiMetrics.body, label + ' Hindi body overflow at ' + width + 'px').toBeLessThanOrEqual(width + 2);
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    }
  }
}

test.describe('NEXORA responsive viewport coverage', () => {
  test('public homepage: 23 viewport widths from 320px to 2560px', async ({ page }) => {
    await checkResponsive(page, '/', 'homepage', '#languageToggle');
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('#contactForm')).toBeAttached();
  });

  test('Health Check: 23 viewport widths from 320px to 2560px', async ({ page }) => {
    await checkResponsive(page, '/health-check.html', 'health-check', '#healthLanguage');
    await expect(page.locator('#questions .q')).toHaveCount(40);
    await expect(page.locator('#generate')).toBeVisible();
  });

  test('owner workspace: 23 viewport widths from 320px to 2560px', async ({ page }) => {
    await checkResponsive(page, '/owner/', 'owner-workspace');
    await expect(page.locator('#auth')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#app')).toBeHidden();
  });
});

test.describe('NEXORA public user journeys', () => {
  test('homepage language switch, mobile navigation, service disclosure and contact validation', async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.locator('h1').first()).toContainText('Clear decisions');

    await page.locator('#languageToggle').click();
    await expect(page.locator('h1').first()).toContainText('स्पष्ट फैसले');
    const langState = await page.locator('#languageToggle').evaluate(el => { const r=el.getBoundingClientRect(), s=getComputedStyle(el); return {display:s.display,visibility:s.visibility,opacity:s.opacity,width:r.width,height:r.height,x:r.x,y:r.y,lang:el.getAttribute('lang'),parent:getComputedStyle(el.parentElement).display}; });
    console.log('Homepage language button after Hindi:', JSON.stringify(langState));
    await page.locator('#languageToggle').scrollIntoViewIfNeeded();
    await page.locator('#languageToggle').click();
    await expect(page.locator('h1').first()).toContainText('Clear decisions');

    await page.locator('#menuToggle').click();
    await expect(page.locator('#mainLinks')).toBeVisible();
    await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded', 'true');

    const service = page.locator('details.service-row').first();
    await expect(service).toBeAttached();
    await service.locator('summary').click();
    await expect(service).toHaveAttribute('open', '');

    await expect(page.locator('a.whatsapp-cta')).toHaveAttribute('href', /wa\.me\/918278007748/);
    await page.locator('#contactForm button[type="submit"]').first().click();
    await expect(page.locator('#nameError')).toContainText('valid name');
    await expect(page.locator('#businessError')).toContainText('business name');
    await expect(page.locator('#phoneError')).toContainText('valid 10-digit');
  });

  test('Health Check: answer a complete category, generate a result, reset and switch language', async ({ page }) => {
    test.setTimeout(90000);
    await page.goto(BASE + '/health-check.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.locator('#questions .q')).toHaveCount(40);
    await page.locator('#clarityDecline').click();
    await expect(page.locator('#clarityConsentNotice')).toBeHidden();
    for (let question = 0; question < 6; question++) {
      await page.locator('input[name="q0-' + question + '"][value="2"]').check();
    }
    console.log('Health Check: six Management answers selected');
    await expect(page.locator('#progressText')).toContainText('6 of 40');
    await page.locator('#generate').click();
    await expect(page.locator('#result')).toContainText('Management');
    console.log('Health Check: generated Management result');

    await page.locator('#reset').click();
    await expect(page.locator('#progressText')).toContainText('0 of 40');
    console.log('Health Check: reset completed');
    await page.locator('#healthLanguage').scrollIntoViewIfNeeded();
    await page.locator('#healthLanguage').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await expect(page.locator('h1')).not.toContainText('Business Health Check');
    const healthLangState = await page.locator('#healthLanguage').evaluate(el => { const r=el.getBoundingClientRect(), s=getComputedStyle(el); return {display:s.display,visibility:s.visibility,opacity:s.opacity,width:r.width,height:r.height,x:r.x,y:r.y}; });
    console.log('Health Check language button after Hindi:', JSON.stringify(healthLangState));
    await page.locator('#healthLanguage').scrollIntoViewIfNeeded();
    await page.locator('#healthLanguage').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toContainText('Business Health Check');
  });

  test('analytics choice can be declined and reopened without granting consent', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    const banner = page.locator('#analyticsNotice');
    await expect(banner).toBeVisible();
    await page.locator('#analyticsDecline').click();
    await expect(banner).toBeHidden();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('nexora_analytics_choice_v2'))).toBe('no');
    await page.locator('#analyticsPreferences').click();
    await expect(banner).toBeVisible();
    await context.close();
  });

  test('valid contact form safely prepares the WhatsApp handoff', async ({ page }) => {
    await page.route('https://wa.me/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>WhatsApp handoff intercepted for test</title>' }));
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#analyticsDecline').click();
    await page.locator('#contactForm [name="name"]').fill('Amit Sharma');
    await page.locator('#contactForm [name="business"]').fill('NEXORA Test Services');
    await page.locator('#contactForm [name="phone"]').fill('9876543210');
    await page.locator('#contactForm [name="city"]').fill('Bahadurgarh');
    await page.locator('#contactForm [name="message"]').fill('I want to discuss operations improvement and business growth.');
    await page.locator('#contactForm button[type="submit"][value="whatsapp"]').click();
    await expect(page).toHaveURL(/wa\.me\/918278007748/);
    const message = new URL(page.url()).searchParams.get('text');
    expect(message).toContain('Name: Amit Sharma');
    expect(message).toContain('Business: NEXORA Test Services');
    expect(message).toContain('City: Bahadurgarh');
  });

  test('mobile touch interactions work on the homepage and Health Check', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    const page = await context.newPage();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#menuToggle').tap();
    await expect(page.locator('#mainLinks')).toBeVisible();
    await page.locator('#languageToggle').tap();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await page.locator('#languageToggle').tap();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto(BASE + '/health-check.html', { waitUntil: 'domcontentloaded' });
    await page.locator('#clarityDecline').tap();
    for (let question = 0; question < 6; question++) {
      await page.locator('input[name="q0-' + question + '"][value="2"]').tap();
    }
    await page.locator('#generate').tap();
    await expect(page.locator('#result')).toContainText('Management');
    await context.close();
  });

  test('workspace stays behind authentication before sign-in', async ({ page }) => {
    await page.goto(BASE + '/owner/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#auth')).toBeVisible();
    await expect(page.locator('#app')).toBeHidden();
    await expect(page.locator('#login')).toBeVisible();
  });
});


test.describe('NEXORA extended safety and navigation checks', () => {
  test('workspace rejects invalid credentials and never reveals dashboard', async ({ page }) => {
    await page.goto(BASE + '/owner/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('#email').fill('nexora-test-invalid@example.invalid');
    await page.locator('#password').fill('Invalid-NEXORA-Test-Password-2027!');
    await page.locator('#login').click();
    await expect(page.locator('#authMsg')).not.toContainText('Signing in', { timeout: 15000 });
    await expect(page.locator('#auth')).toBeVisible();
    await expect(page.locator('#app')).toBeHidden();
    await expect(page.locator('#welcome')).toBeEmpty();
  });

  test('public pages load without uncaught browser errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const path of ['/', '/health-check.html', '/owner/']) {
      const response = await page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
      expect(response && response.status(), path + ' HTTP response').toBeLessThan(400);
    }
    expect(errors, 'uncaught JavaScript errors').toEqual([]);
  });

  test('homepage contact and safety links have valid destinations', async ({ page }) => {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.locator('a.whatsapp-cta')).toHaveAttribute('href', /^https:\/\/wa\.me\/918278007748/);
    await expect(page.locator('#contactForm')).toBeAttached();
    const localLinks = await page.locator('a[href^="/"]').evaluateAll(links => links.map(a => a.getAttribute('href')));
    for (const href of [...new Set(localLinks)]) {
      const response = await page.request.get(BASE + href);
      expect(response.status(), 'local link ' + href).toBeLessThan(400);
    }
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('workspace exposes only sign-in before authentication', async ({ page }) => {
    await page.goto(BASE + '/owner/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.locator('#auth')).toBeVisible();
    await expect(page.locator('#app')).toBeHidden();
    await expect(page.locator('input#password')).toHaveAttribute('type', 'password');
    await expect(page.locator('input#email')).toHaveAttribute('type', 'email');
    await expect(page.locator('button#login')).toBeEnabled();
  });
});
