import { createClient } from '@supabase/supabase-js';
import { safeStorage } from './safeStorage';

const envUrl = import.meta.env.VITE_SUPABASE_URL;
export const isSupabaseConfigured =
  typeof envUrl === 'string' &&
  envUrl.startsWith('http') &&
  !envUrl.includes('placeholder.supabase.co') &&
  typeof import.meta.env.VITE_SUPABASE_ANON_KEY === 'string' &&
  import.meta.env.VITE_SUPABASE_ANON_KEY.trim() !== '' &&
  import.meta.env.VITE_SUPABASE_ANON_KEY !== 'placeholder';

export const supabaseUrl = isSupabaseConfigured ? envUrl : 'https://placeholder.supabase.co';
export const supabaseAnonKey = isSupabaseConfigured
  ? String(import.meta.env.VITE_SUPABASE_ANON_KEY)
  : 'placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DEVICE_ID_KEY = 'scanherb_device_id';

export function getOrCreateDeviceId(): string {
  try {
    const existing = safeStorage.getItem(DEVICE_ID_KEY);
    if (existing && existing.trim().length >= 8) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    safeStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return `dev-ephemeral-${Date.now()}`;
  }
}
