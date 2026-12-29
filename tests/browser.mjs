import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
});
try {
  const p = await browser.newPage({
    viewport: { width: 1360, height: 920 },
    reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(6000);
  const url = process.env.BASE_URL || 'http://localhost:3000';
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const go = async (r) => {
    await p.goto(url + '/' + r);
    await p.locator('.profile').waitFor({ state: 'attached' });
  };
  const btn = (name) => p.getByRole('button', { name, exact: true });
  const click = (name) => btn(name).click();
  const fill = (label, value) => p.getByLabel(label, { exact: true }).fill(value);
  const save = async () => {
    await click('Save');
    await p.locator('dialog').waitFor({ state: 'hidden' });
  };
  await go('onboarding');
  for (let i = 0; i < 5; i++) await click('Continue');
  await click('Open Today');
  await click('Complete Drink water');
  await p.reload();
  assert.equal(await btn('Complete Drink water').getAttribute('aria-pressed'), 'true');
  await p.locator('.art img').evaluate((i) => i.decode());
  await click('Switch theme');
  await click('Daily check-in');
  await fill('Mood', 'Calm');
  await save();
  await click('Quick add');
  await click('Add task');
  await fill('Title', 'Call family');
  await save();
  await click('Goals');
  await click('Goal');
  await fill('Title', 'Choose a race');
  await save();
  await p.reload();
  await p.getByPlaceholder('Find a goal').fill('Choose a race');
  await p.getByText('Choose a race', { exact: false }).first().waitFor();
  await click('Planner');
  await click('Complete Call family');
  await p.reload();
  assert.equal(await btn('Complete Call family').getAttribute('aria-pressed'), 'true');
  await click('Quick add');
  await click('Log workout');
  await fill('Title', 'Easy run');
  await save();
  await click('Performance');
  await p.getByText('Easy run', { exact: false }).first().waitFor();
  await click('Tizona');
  await btn('Lead').first().click();
  await fill('Title', 'Test prospect');
  await save();
  await p.getByText('Test prospect', { exact: false }).first().waitFor();
  await click('Content Studio');
  await btn('Content').first().click();
  await fill('Title', 'Test shot list');
  await save();
  const studio = p.locator('.unseen');
  await studio.locator('summary').first().click();
  await click('Load Vol. 01 · 4 briefs');
  await studio.locator('details summary').first().click();
  await studio.getByLabel('Collaborator').first().fill('Practice partner');
  await click('Save for review (4)');
  await p.reload();
  const pending = p.locator('.row .title').filter({ hasText: 'Pending approval' });
  await pending.first().waitFor();
  assert.equal(await pending.count(), 4);
  await studio.locator('summary').first().click();
  await click('Load Vol. 01 · 4 briefs');
  assert(await btn('Save for review (4)').isDisabled());
  await pending.filter({ hasText: 'The Mental Game' }).first().click();
  const editor = p.locator('dialog');
  assert.equal(await editor.getByLabel('Collaborator').inputValue(), 'Practice partner');
  await editor.getByLabel('Production stage').selectOption('Scheduled');
  await click('Save');
  await editor.getByRole('alert').waitFor();
  await editor.getByLabel('Editorial review').selectOption('Approved');
  await save();
  await click('Finances');
  await btn('Personal finance').first().click();
  await fill('Title', 'Test expense');
  await fill('Amount', '25.50');
  await save();
  await p.getByText('-$25.50').waitFor();
  await btn('Quick add').focus();
  await p.keyboard.press('Enter');
  await p.locator('dialog').waitFor();
  await p.keyboard.press('Escape');
  await p.locator('dialog').waitFor({ state: 'hidden' });
  await click('Journal');
  await fill('Journal text', 'A quiet morning.');
  await p.reload();
  assert.equal(await p.getByLabel('Journal text').inputValue(), 'A quiet morning.');
  await click('Review');
  await fill('Weekly highlights', 'A walk.');
  await click('Finish review');
  await p.reload();
  await btn('Review complete').waitFor();
  await click('Month');
  await p.locator('.rating select').first().selectOption('6');
  await p.reload();
  await click('Month');
  assert.equal(await p.locator('.rating select').first().inputValue(), '6');
  await go('inner-life/meditation');
  await click('Start');
  await p.waitForTimeout(1300);
  await click('Pause');
  await click('Resume');
  await click('Reset');
  await p.setViewportSize({ width: 375, height: 812 });
  await click('Today');
  await p.locator('.hero').waitFor();
  assert(await p.locator('.shell.dark').count());
  await click('Menu');
  await click('Tizona');
  await btn('Lead').first().waitFor();
  for (const path of [
    'performance/running',
    'performance/pickleball',
    'business',
    'finances',
    'experiences',
    'content',
    'growth',
    'journal',
    'goals',
    'review',
    'habits',
    'planner',
    'settings',
    'inner-life',
    'today',
  ]) {
    await go(path);
    await p.locator('section').first().waitFor();
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      path + ' overflows',
    );
  }
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const cached = await p.evaluate(async () => {
    const c = await caches.open('side-out-offline-v1');
    return (await c.keys()).map((r) => new URL(r.url).pathname);
  });
  assert.deepEqual(cached, ['/offline.html']);
  await p.context().setOffline(true);
  await p.goto(url + '/journal');
  await p.getByText(/You’re offline/).waitFor();
  assert.deepEqual(errors, []);
  console.log('Side Out browser checks passed');
} finally {
  await browser.close();
}
