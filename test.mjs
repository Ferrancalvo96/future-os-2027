import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e));
  await p.goto((process.env.BASE_URL ?? 'http://localhost:3000') + '/vision', {
    waitUntil: 'networkidle',
  });
  await p.waitForTimeout(600);
  const click = (name) => p.getByRole('button', { name, exact: true }).click();
  await p.screenshot({ path: '/tmp/board.png' });
  assert.equal(await p.locator('.tile').count(), 5);
  const file = p.waitForEvent('download');
  await click('Export');
  assert.equal((await file).suggestedFilename(), 'Future-OS-2027.png');
  await p.locator('.tile').first().click();
  await p.getByRole('checkbox').first().uncheck();
  await p.reload({ waitUntil: 'networkidle' });
  assert.match(await p.locator('.tile').first().innerText(), /33%/);
  await click('Add goal');
  await p.getByPlaceholder('Write my first book').fill('Publish a novel');
  await click('Create goal');
  await p.getByRole('heading', { name: 'Publish a novel' }).waitFor();
  assert.equal(await p.getByRole('checkbox').count(), 12);
  await click('Future Self');
  await click('I feel stuck');
  await click('Send');
  await p.getByText(/Make it smaller/).waitFor();
  await click('Progress');
  await p.getByText(/72 monthly actions/).waitFor();
  await click('Vision board');
  await p.setViewportSize({ width: 375, height: 810 });
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 375));
  await p.locator('.tile').last().click();
  await click('Edit goal');
  await click('Delete');
  await click('Confirm deletion of Publish a novel');
  assert.equal(await p.locator('.tile').count(), 5);
  await click('Demo mode');
  await click('Open personal board');
  await p.getByPlaceholder('Write my first book').fill('Learn Spanish');
  await click('Create goal');
  await click('Vision board');
  assert.equal(await p.locator('.tile').count(), 1);
  assert.deepEqual(errors, []);
  console.log('Browser checks passed');
} finally {
  await browser.close();
}
