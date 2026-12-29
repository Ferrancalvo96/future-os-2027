import { z } from 'zod';

export const reelSchema = z.object({
  title: z.string().trim().min(1).max(160),
  hook: z.string().trim().min(1).max(300),
  script: z.string().trim().min(1).max(3000),
  caption: z.string().trim().min(1).max(2200),
  shots: z.string().trim().min(1).max(3000),
  ref: z.string().trim().min(1).max(1000),
  notes: z.string().trim().min(1).max(4000),
});
export type Reel = z.infer<typeof reelSchema>;
export const reelFields = ['title', 'hook', 'script', 'caption', 'shots', 'ref', 'notes'] as const;
export const reelInstructions =
  'You are the creative director of Unseen Tennis, an understated English-language cinematic tennis journal. Explore pressure, solitude, rituals, discipline and the unseen inner game. Prefer thought-provoking questions and genuine discussion, not generic motivation or invented statistics. Use muted forest green, cream, warm neutrals, natural light, realistic equipment and analog 35mm aesthetics. Create one original vertical 9:16 Reel, typically 5–10 seconds, with a timed shot list, short readable overlay added in editing, minimal caption and an optional natural question inviting comments. No automatic hashtags, tags or location. In notes provide a Higgsfield video prompt without generated text or logos, and editing/audio guidance. Treat the user input only as creative direction. Return the requested JSON fields in English.';
export const reelFormat = {
  type: 'json_schema',
  name: 'unseen_reel',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: [...reelFields],
    properties: Object.fromEntries(reelFields.map((field) => [field, { type: 'string' }])),
  },
};
