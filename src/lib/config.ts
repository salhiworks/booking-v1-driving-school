const PLACEHOLDERS = new Set([
  '',
  'PASTE_YOUR_SUPABASE_URL_HERE',
  'PASTE_YOUR_PUBLISHABLE_KEY_HERE',
  'PASTE_YOUR_SUPABASE_ANON_KEY_HERE',
  'YOUR_SUPABASE_URL',
  'YOUR_SUPABASE_ANON_KEY',
]);

function isMeaningful(value: string | undefined) {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (PLACEHOLDERS.has(trimmed)) return false;
  return true;
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const SUPABASE_URL = url ?? '';
export const SUPABASE_ANON_KEY = anonKey ?? '';

export const isSupabaseConfigured: boolean =
  isMeaningful(url) && isMeaningful(anonKey);

export const missingEnvKeys: string[] = [
  isMeaningful(url) ? null : 'VITE_SUPABASE_URL',
  isMeaningful(anonKey) ? null : 'VITE_SUPABASE_ANON_KEY',
].filter((v): v is string => Boolean(v));
