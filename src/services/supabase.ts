import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

/**
 * The shared Supabase client.
 * When env vars are missing we still create a dummy client so the
 * app can render a helpful "not configured" banner instead of crashing.
 */
export const supabase = createClient(
  url || 'https://example.supabase.co',
  anonKey || 'missing-anon-key',
  {
    realtime: { params: { eventsPerSecond: 10 } },
  },
);

export const HOST_PASSWORD =
  (import.meta.env.VITE_HOST_PASSWORD as string | undefined) || 'goldenbell';
