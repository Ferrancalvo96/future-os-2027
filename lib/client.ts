import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const cloud = url && key ? createClient(url, key) : null;
export const partial = Boolean(url || key) && !cloud;
export async function headersForAI() {
  const token = (await cloud?.auth.getSession())?.data.session?.access_token;
  return { 'Content-Type': 'application/json', Authorization: token ? 'Bearer ' + token : '' };
}
