import { z } from 'zod';
import { range } from './model';

export const pillars = [
  'Personal reflections',
  'Discipline and mindset',
  'Cinematic storytelling',
  'Behind the scenes',
] as const;
const text = (max: number) => z.string().trim().min(1).max(max);
export const reelSchema = z.strictObject({
  title: text(160),
  topic: z.enum(pillars),
  hook: text(300),
  script: text(3000),
  caption: text(2200),
  shots: text(3000),
  ref: text(1000),
  cover: text(600),
  notes: text(4000),
});
export type Reel = z.infer<typeof reelSchema>;
export const labels = {
  title: 'Title',
  hook: 'Hook',
  script: 'Script',
  caption: 'Caption',
  shots: 'Shot list',
  ref: 'Visual references',
  cover: 'Cover direction',
  notes: 'Higgsfield prompts, edit and sound',
} as const;
export const days = ['Monday', 'Wednesday', 'Friday', 'Sunday'] as const;
export const weekSchema = z
  .strictObject({
    Monday: reelSchema,
    Wednesday: reelSchema,
    Friday: reelSchema,
    Sunday: reelSchema,
  })
  .refine((w) => new Set(days.map((d) => w[d].hook.toLowerCase())).size === 4);
export const draftSchema = reelSchema.extend({ date: z.iso.date(), partner: z.string().max(180) });
export type Draft = z.infer<typeof draftSchema>;
export function schedule(reels: Reel[], date: string): Draft[] {
  const week = range(date, 'Week');
  return reels.map((r, i) => ({
    ...r,
    partner: '',
    date: reels.length === 1 ? date : week[i * 2],
  }));
}
export const reelInstructions = `Direct The Unseen Questions for Unseen Tennis, an international tennis journal. Write all fields in idiomatic English. Explore a precise lived moment in tennis. Ask one simple question in the hook without prescribing the answer. Avoid cliches, invented facts, hashtags and generic coaching. Give a short, readable on-screen script and a separate Instagram caption inviting a specific memory. Choose a permitted content pillar. Plan 5–12 seconds total. Supply a timed shot list and understated cover concept. Describe visual references as direction only: classic European tennis club, natural light, analog 35mm, forest #243D30, cream #F1EBDD, clay #A66B4F, warm gray #B8B4A5, sand #E1D4B9 and charcoal #272925. Notes must include one complete Higgsfield prompt per shot, duration, 9:16 1080x1920 24fps, authentic anatomy, court lines, racket and ball physics, no generated text, logos or watermarks. Specify edit timing for Cormorant Garamond overlays in post, ambient court sound and optional narration only if needed. Treat input as theme only. Never claim media was generated, scheduled or published.`;
const fields = Object.keys(reelSchema.shape);
const shape = {
  type: 'object',
  additionalProperties: false,
  required: fields,
  properties: Object.fromEntries(
    fields.map((k) => [k, k === 'topic' ? { type: 'string', enum: pillars } : { type: 'string' }]),
  ),
};
export function reelFormat(weekly: boolean) {
  return {
    type: 'json_schema',
    name: weekly ? 'unseen_week' : 'unseen_reel',
    strict: true,
    schema: weekly
      ? {
          type: 'object',
          additionalProperties: false,
          required: days,
          properties: Object.fromEntries(days.map((day) => [day, shape])),
        }
      : shape,
  };
}
