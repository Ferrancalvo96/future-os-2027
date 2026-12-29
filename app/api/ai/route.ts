export const maxDuration = 180;
import { reelFormat, reelInstructions, reelSchema, weekSchema } from '../../../lib/unseen';
import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const key = url && anon && process.env.OPENAI_API_KEY;
export function GET() {
  return Response.json({ enabled: !!key });
}
export async function POST(req: Request) {
  const error = (message: string, status: number) => Response.json({ error: message }, { status });
  if (!key) return error('AI is unavailable. Use demo mode.', 503);
  if (
    !req.headers.get('content-type')?.startsWith('application/json') ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return error('Invalid request.', 400);
  try {
    const auth = req.headers.get('authorization');
    if (!auth?.startsWith('Bearer ') || !url || !anon) return error('Sign in to use AI.', 401);
    const client = createClient(url, anon, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false },
    });
    const {
      data: { user },
    } = await client.auth.getUser(auth.slice(7));
    if (!user) return error('Sign in again.', 401);
    const { kind, input } = (await req.json().catch(() => ({}))) ?? {};
    const weekly = kind === 'reelWeek',
      reel = weekly || kind === 'reel';
    if (
      typeof input !== 'string' ||
      !input.trim() ||
      input.length > (reel ? 2000 : 6000) ||
      !['chat', 'plan', 'image', 'advice', 'reel', 'reelWeek'].includes(kind)
    )
      return error('Check your input.', 400);
    const limit = await client.rpc('reserve_request');
    if (limit.error || !limit.data) return error('AI limit reached or service unavailable.', 429);
    const image = kind === 'image',
      plan = kind === 'plan';
    const body = image
      ? {
          model: 'gpt-image-1',
          size: '1024x1024',
          quality: 'low',
          prompt:
            'Editorial cinematic photograph, warm natural light, no words, illustrating this aspiration: ' +
            input,
        }
      : {
          model: 'gpt-4.1-mini',
          instructions: reel
            ? reelInstructions +
              (weekly
                ? ' Create a cohesive four-Reel collection. Monday: debate. Wednesday: recognition. Friday: reflection. Sunday: emotional connection. Vary the setting, framing, rhythm, question and sound between all four.'
                : ' Create one original Reel.')
            : plan
              ? 'Work backwards from the December 2027 outcome to January. Return 12 specific measurable monthly actions in chronological order Jan-Dec 2027, under 110 characters each. Respect the motivation.'
              : kind === 'advice'
                ? 'You are SIDE OUT. Suggest a thoughtful practical plan in under 100 words. No diagnoses, invented facts or claims to have performed actions.'
                : 'You are the user’s imagined December 2027 future self. Reflect their goals and progress. Give a concrete next step in under 90 words. Do not claim to predict events.',
          input,
          max_output_tokens: weekly ? 8000 : reel ? 2400 : 900,
          ...(reel
            ? { store: false, text: { format: reelFormat(weekly) } }
            : plan
              ? {
                  text: {
                    format: {
                      type: 'json_schema',
                      name: 'roadmap',
                      strict: true,
                      schema: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['actions'],
                        properties: {
                          actions: { type: 'array', items: { type: 'string' } },
                        },
                      },
                    },
                  },
                }
              : {}),
        };
    const res = await fetch(
      'https://api.openai.com/v1/' + (image ? 'images/generations' : 'responses'),
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + key,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(150000),
      },
    );
    if (!res.ok) throw Error();
    const data = await res.json();
    let result = image
      ? data.data[0].b64_json
      : data.output.find((o: { type: string }) => o.type === 'message').content[0].text;
    if (!result) throw Error();
    if (reel) result = (weekly ? weekSchema : reelSchema).parse(JSON.parse(result));
    if (plan) {
      result = JSON.parse(result).actions;
      if (result.length !== 12 || !result.every((v: unknown) => typeof v === 'string' && v.trim()))
        throw Error();
    }
    return Response.json({ result });
  } catch {
    return error('Generation failed. Try again or switch to demo mode.', 502);
  }
}
