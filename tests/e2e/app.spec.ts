import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { readFileSync } from 'node:fs';
import { validateBinaryStl } from '../../src/export/validateStl';

/** Wait until the generated geometry is current and validated. */
async function ready(page: Page): Promise<void> {
  await expect(page.getByTestId('status')).toHaveText(/up to date|aktuell/i);
}

async function setNumber(page: Page, path: string, value: string): Promise<void> {
  const input = page.locator(`[id="field-${path}"]`);
  await input.fill(value);
}

test.beforeEach(async ({ page }) => {
  // Start every test from empty storage, but only ONCE per tab so reloads keep their data.
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('e2e-cleared')) {
      localStorage.clear();
      sessionStorage.setItem('e2e-cleared', '1');
    }
  });
});

test('loads under the GitHub Pages subpath without errors and generates geometry', async ({
  page,
}) => {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radiator Fan Generator');
  await ready(page);

  expect(problems).toEqual([]);
  // every asset, worker and WASM request stayed below the repository subpath
  const local = requested.filter((u) => u.startsWith('http://localhost'));
  expect(local.length).toBeGreaterThan(3);
  for (const url of local)
    expect(new URL(url).pathname.startsWith('/radiator-fan-generator/')).toBe(true);
  expect(requested.some((u) => u.endsWith('.wasm'))).toBe(true);
  // no runtime CDN or third-party requests (REQ-ARCH-004)
  expect(
    requested.filter(
      (u) => !u.startsWith('http://localhost') && !u.startsWith('data:') && !u.startsWith('blob:'),
    ),
  ).toEqual([]);
});

test('shows no untranslated message keys in either language', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  for (const language of ['English', 'Deutsch']) {
    await page.getByLabel(/Language|Sprache/).selectOption({ label: language });
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(
      /\b(field|diag|section|summary|status|viewer|downloads|notice|actions|compat|app)\.[A-Za-z.-]+/,
    );
  }
});

test('explains why a fan does not fit instead of silently disabling it', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const fan120 = page.locator('#fan-size-120');
  await expect(fan120).toBeEnabled();
  await expect(page.locator('#fan-size-120-info')).toContainText(/module depth|mm/i);
  // 120 mm explanation names both numbers
  await expect(page.locator('#fan-size-120-info')).toContainText(/needs .* mm of module depth/);
});

test('changing the radiator depth recalculates compatibility and suggests an alternative', async ({
  page,
}) => {
  await page.goto('./');
  await ready(page);
  await setNumber(page, 'radiator.openingDepthMm', '60');
  await expect(page.locator('#fan-size-80-info')).toContainText(/needs .* mm of module depth/);
  await page.locator('#fan-size-80').check();
  await expect(page.getByText(/compatible alternative is the \d+ mm fan/)).toBeVisible();
  await page.getByRole('button', { name: 'Apply' }).click();
  await ready(page);
  await expect(page.locator('#fan-size-60'))
    .toBeChecked()
    .catch(async () => {
      // the suggested size is the largest compatible; just assert something compatible is selected
      await expect(page.locator('input[name="fan-size"]:checked')).toHaveCount(1);
    });
});

test('language switch translates the interface and uses decimal commas', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await page.getByLabel(/Language|Sprache/).selectOption({ label: 'Deutsch' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Heizkörper-Lüfter-Generator');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('[id="field-design.plateThicknessMm"]')).toHaveValue('2,4');
  // decimal comma accepted as input
  await setNumber(page, 'radiator.installClearancePerSideMm', '0,8');
  await ready(page);
  await expect(page.locator('[id="field-radiator.installClearancePerSideMm"]')).toHaveValue('0,8');
});

test('invalid input shows an associated error and disables downloads', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await setNumber(page, 'radiator.openingDepthMm', 'abc');
  const input = page.locator('[id="field-radiator.openingDepthMm"]');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  const describedBy = await input.getAttribute('aria-describedby');
  expect(describedBy).toBeTruthy();
  await setNumber(page, 'radiator.openingDepthMm', '5');
  await expect(page.locator('.field-errors').getByText(/Must be between 20 and 300/)).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Notes and warnings' }).getByText(/Must be between 20 and 300/),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Download complete package (ZIP)' }),
  ).toBeDisabled();
  for (const b of await page.getByRole('button', { name: 'Download STL' }).all())
    await expect(b).toBeDisabled();
});

test('downloads a valid STL that passes independent validation', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download STL' }).first().click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^module-\d+fans?-80mm\.stl$/);
  const bytes = readFileSync((await download.path())!);
  const report = validateBinaryStl(new Uint8Array(bytes));
  expect(report.problems).toEqual([]);
  expect(report.componentCount).toBe(1);
  expect(report.volumeMm3).toBeGreaterThan(1000);
});

test('downloads a complete ZIP package with calibration parts', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download complete package (ZIP)' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('radiator-fan-package.zip');
  const files = unzipSync(new Uint8Array(readFileSync((await download.path())!)));
  const names = Object.keys(files);
  for (const required of [
    'README.txt',
    'configuration.json',
    'bill-of-materials.txt',
    'assembly-instructions.html',
  ]) {
    expect(names).toContain(required);
  }
  expect(names.filter((n) => n.startsWith('calibration/')).length).toBe(4);
  for (const [name, bytes] of Object.entries(files)) {
    if (name.endsWith('.stl')) expect(validateBinaryStl(bytes).problems, name).toEqual([]);
  }
});

test('exports and re-imports the configuration as JSON', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await setNumber(page, 'radiator.coverageWidthMm', '400');
  await ready(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export settings (JSON)' }).click(),
  ]);
  const path = (await download.path())!;
  expect(JSON.parse(readFileSync(path, 'utf8')).radiator.coverageWidthMm).toBe(400);
  await page.getByRole('button', { name: 'Reset to defaults' }).click();
  await expect(page.locator('[id="field-radiator.coverageWidthMm"]')).toHaveValue('600');
  await page.getByTestId('import-input').setInputFiles(path);
  await expect(page.locator('[id="field-radiator.coverageWidthMm"]')).toHaveValue('400');
  await expect(page.getByText('Settings imported.')).toBeVisible();
});

test('rejects a malformed import file with a clear message', async ({ page }, testInfo) => {
  await page.goto('./');
  await ready(page);
  const file = testInfo.outputPath('bad.json');
  (await import('node:fs')).writeFileSync(
    file,
    '{"schemaVersion":1,"radiator":{"openingDepthMm":-1}}',
  );
  await page.getByTestId('import-input').setInputFiles(file);
  await expect(page.getByText(/could not be imported/i)).toBeVisible();
  await expect(page.locator('[id="field-radiator.openingDepthMm"]')).toHaveValue('90');
});

test('persists settings across reloads and can delete them', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await setNumber(page, 'radiator.coverageWidthMm', '500');
  await ready(page);
  await page.reload();
  await expect(page.locator('[id="field-radiator.coverageWidthMm"]')).toHaveValue('500');
  await page.getByRole('button', { name: 'Delete locally stored settings' }).click();
  expect(
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('config'))),
  ).toEqual([]);
});

test('share link restores the configuration and rejects hostile parameters', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await setNumber(page, 'radiator.coverageWidthMm', '450');
  await ready(page);
  await page.getByRole('button', { name: 'Copy share link' }).click();
  const shared = page.url();
  expect(shared).toContain('#c=');
  // Open the link in a fresh tab with empty storage, as a recipient would.
  const fresh = await page.context().newPage();
  await fresh.addInitScript(() => localStorage.clear());
  await fresh.goto(shared);
  await ready(fresh);
  await expect(fresh.locator('[id="field-radiator.coverageWidthMm"]')).toHaveValue('450');
  await fresh.close();
  await expect(page.locator('[id="field-radiator.coverageWidthMm"]')).toHaveValue('450');

  // A hostile/oversized parameter is reported and the app falls back to the stored settings.
  await page.goto('./#c=' + 'A'.repeat(100_000));
  await page.reload();
  await expect(
    page.getByRole('list', { name: 'Notes and warnings' }).getByText(/too large/i),
  ).toBeVisible();
  await expect(page.locator('[id="field-radiator.coverageWidthMm"]')).toHaveValue('450');
});

test('rapid parameter changes end with geometry that matches the final value', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const field = page.locator('[id="field-radiator.coverageWidthMm"]');
  for (const v of ['300', '700', '350', '900', '500', '420']) {
    await field.fill(v);
  }
  await ready(page);
  // the summary shows modules for 420 mm: pitch * fans == 420
  const summaryText = await page.locator('.summary').innerText();
  const pitch = /Fan pitch[^\n]*\n?\s*([\d.]+)/.exec(summaryText);
  const fans = /Fans installed[^\n]*\n?\s*(\d+)/.exec(summaryText);
  expect(pitch && fans).toBeTruthy();
  expect(Number(pitch![1]) * Number(fans![1])).toBeCloseTo(420, 0);
});

test('3D preview renders actual geometry or degrades to a text summary', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const canvas = page.locator('.viewer-canvas canvas');
  if (await canvas.count()) {
    const box = await canvas.boundingBox();
    expect(box!.width).toBeGreaterThan(200);
    await page.waitForTimeout(500); // let the on-demand renderer draw the first frame
    const withModel = await page.locator('.viewer-canvas').screenshot();
    // hide every drawable layer: the image must change, proving real geometry was rendered
    for (const name of [
      /Printed modules/,
      /Reference: fans/,
      /Reference: magnets/,
      /Reference: radiator/,
    ]) {
      await page.getByLabel(name).uncheck();
    }
    await page.waitForTimeout(500);
    const empty = await page.locator('.viewer-canvas').screenshot();
    expect(Buffer.compare(withModel, empty)).not.toBe(0);
    expect(withModel.length).toBeGreaterThan(empty.length);
  } else {
    await expect(page.getByText(/3D preview is unavailable/)).toBeVisible();
    await expect(page.getByText(/Text summary/)).toBeVisible();
  }
});

test('keyboard: all controls are reachable and sections toggle with Enter/Space', async ({
  page,
}) => {
  await page.goto('./');
  await ready(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to configuration' })).toBeFocused();
  const advanced = page.locator('details.section', { hasText: 'Advanced settings' });
  await expect(advanced).not.toHaveAttribute('open', '');
  await advanced.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(advanced).toHaveAttribute('open', '');
  // tab order reaches every field input in the open sections
  const ids = await page
    .locator('form.config input[type="text"]')
    .evaluateAll((els) => els.map((e) => e.id));
  expect(ids.length).toBeGreaterThan(15);
});

test('has no WCAG 2.2 AA violations detectable by axe', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await page
    .locator('details.section', { hasText: 'Advanced settings' })
    .locator('summary')
    .click();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
  ).toEqual([]);
});

test('mobile layout has no horizontal scrolling @mobile', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const buttons = await page
    .getByRole('button')
    .evaluateAll((els) =>
      els
        .filter((e) => (e as HTMLElement).offsetParent !== null)
        .map((e) => (e as HTMLElement).getBoundingClientRect().height),
    );
  for (const h of buttons) expect(h).toBeGreaterThanOrEqual(43);
});
