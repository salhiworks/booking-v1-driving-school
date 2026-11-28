import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  isSupabaseConfigured,
  missingEnvKeys,
} from './config';

const FALLBACK_URL = 'https://placeholder.supabase.co';
const FALLBACK_KEY = 'public-anon-placeholder';

if (!isSupabaseConfigured && import.meta.env.DEV) {
  // Don't crash — keep the public site usable with demo data and surface a banner.
  // eslint-disable-next-line no-console
  console.warn(
    `[DriveWell] Supabase is not connected. Missing: ${missingEnvKeys.join(', ') || 'env vars'}. ` +
      `Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to enable real services, bookings, and admin data.`
  );
}

// Important: when Supabase isn't configured, ALWAYS use the safe fallback URL/key.
// Passing placeholder strings like "PASTE_YOUR_SUPABASE_URL_HERE" to createClient
// throws an "Invalid URL" error at import time, which would blank the entire app.
function buildClient(): SupabaseClient {
  const url = isSupabaseConfigured ? SUPABASE_URL : FALLBACK_URL;
  const key = isSupabaseConfigured ? SUPABASE_ANON_KEY : FALLBACK_KEY;
  try {
    return createClient(url, key, {
      auth: {
        persistSession: isSupabaseConfigured,
        autoRefreshToken: isSupabaseConfigured,
        detectSessionInUrl: isSupabaseConfigured,
      },
    });
  } catch (err) {
    // Final safety net — never crash the bundle at import time.
    // eslint-disable-next-line no-console
    console.error('[DriveWell] Failed to initialize Supabase client. Using stub.', err);
    return createClient(FALLBACK_URL, FALLBACK_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
}

export const supabase = buildClient();

export { isSupabaseConfigured, missingEnvKeys } from './config';
