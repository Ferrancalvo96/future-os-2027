import { it, expect, vi, afterEach } from 'vitest';
import { weekSchema, reelSchema, days, schedule } from '../lib/unseen';
import raw from '../lib/vol01.json';
const briefs = raw.map((x) => reelSchema.parse(x));
const week = Object.fromEntries(days.map((d, i) => [d, briefs[i]]));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});
it('places four distinct briefs in the selected civil week', () => {
  expect(weekSchema.parse(week)).toEqual(week);
  expect(schedule(briefs, '2027-01-06').map((d) => d.date)).toEqual([
    '2027-01-04',
    '2027-01-06',
    '2027-01-08',
    '2027-01-10',
  ]);
  expect(schedule([briefs[0]], '2027-01-06')[0].date).toBe('2027-01-06');
});
it('rejects repeated hooks, missing scenes and fabricated metrics', () => {
  expect(weekSchema.safeParse({ ...week, Friday: week.Monday }).success).toBe(false);
  expect(reelSchema.safeParse({ ...briefs[0], shots: '' }).success).toBe(false);
  expect(reelSchema.safeParse({ ...briefs[0], Reach: '5' }).success).toBe(false);
});
it.each(['reel', 'reelWeek'])(
  'uses verified identity and quota before requesting %s with simulated services',
  async (kind) => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://test.invalid');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test');
    vi.stubEnv('OPENAI_API_KEY', 'test');
    const output = kind === 'reel' ? briefs[0] : week;
    const mock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ id: 'test-id' }))
      .mockResolvedValueOnce(Response.json(true))
      .mockResolvedValueOnce(
        Response.json({
          output: [{ type: 'message', content: [{ text: JSON.stringify(output) }] }],
        }),
      );
    vi.stubGlobal('fetch', mock);
    const { POST } = await import('../app/api/ai/route');
    const result = await POST(
      new Request('http://localhost/api/ai', {
        method: 'POST',
        headers: { Authorization: 'Bearer test', 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, input: 'Confidence' }),
      }),
    );
    expect(await result.json()).toEqual({ result: output });
    expect(mock.mock.calls.map((c) => String(c[0]))).toEqual([
      'https://test.invalid/auth/v1/user',
      'https://test.invalid/rest/v1/rpc/reserve_request',
      'https://api.openai.com/v1/responses',
    ]);
  },
);
