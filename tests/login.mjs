// Run against a separate development build with the dummy .invalid URL documented in README.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
try {
  const p = await browser.newPage({ reducedMotion: 'reduce' });
  const base = 'http://localhost:3020';
  let sent = false,
    workspace;
  const user = {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'preview@example.invalid',
    role: 'authenticated',
    aud: 'authenticated',
    app_metadata: { provider: 'email' },
    user_metadata: {},
  };
  await p.route('https://test.invalid/**', async (r) => {
    const req = r.request(),
      path = new URL(req.url()).pathname;
    let response = {};
    if (path === '/auth/v1/otp') {
      sent = req.postDataJSON().email === user.email;
    } else if (path === '/auth/v1/user') response = user;
    else if (path === '/rest/v1/workspaces') {
      if (req.method() === 'POST') workspace = { ...req.postDataJSON(), revision: 1 };
      else if (req.method() === 'PATCH') {
        workspace = { ...workspace, ...req.postDataJSON() };
        response = { revision: workspace.revision };
      } else
        response = (req.headers().accept || '').includes('object')
          ? workspace || null
          : workspace
            ? [workspace]
            : [];
    }
    await r.fulfill({ json: response, headers: { 'access-control-allow-origin': '*' } });
  });
  await p.goto(base + '/journal');
  await p.waitForURL('**/login');
  await p.getByLabel('Email').fill(user.email);
  await p.getByText('Send sign-in link').click();
  await p.getByText(/Check your email/).waitFor();
  assert(sent);
  await p.goto(
    base +
      '/today#access_token=local-preview&token_type=bearer&expires_in=3600&refresh_token=local-preview&type=magiclink',
  );
  await p.getByRole('button', { name: 'Complete Drink water' }).click();
  await p.waitForFunction(() => !document.querySelector('.notice'));
  await p.reload();
  assert.equal(
    await p.getByRole('button', { name: 'Complete Drink water' }).getAttribute('aria-pressed'),
    'true',
  );
  assert.equal(workspace.revision, 2);
  await p.getByRole('button', { name: 'Settings', exact: true }).click();
  await p.getByText('Sign out', { exact: true }).click();
  await p.waitForURL('**/login');
  console.log('Mocked email auth and remote storage checks passed');
} finally {
  await browser.close();
}
