import { afterEach, it, expect, vi } from 'vitest';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});
it('rejects unauthenticated AI calls before any provider request', async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.invalid');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test');
  vi.stubEnv('OPENAI_API_KEY', 'test');
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  const { POST } = await import('../app/api/ai/route');
  const response = await POST(
    new Request('http://localhost/api/ai', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    }),
  );
  expect(response.status).toBe(401);
  expect(request).not.toHaveBeenCalled();
});
it('keeps AI unavailable without configuration', async () => {
  vi.stubEnv('OPENAI_API_KEY', '');
  const { GET } = await import('../app/api/ai/route');
  expect(await GET().json()).toEqual({ enabled: false });
});
