import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const GUEST_TOKEN_STORAGE_KEY = 'bharat_thrill_guest_token_v1';

function generateGuestToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const randomPart = Math.random().toString(36).slice(2, 14);
  return `btg-${Date.now().toString(36)}-${randomPart}`;
}

export function getGuestToken(): string {
  if (typeof window === 'undefined') {
    return 'ssr-guest-placeholder-0001';
  }
  try {
    const existing = window.localStorage.getItem(GUEST_TOKEN_STORAGE_KEY);
    if (existing && existing.length >= 16) {
      return existing;
    }
    const fresh = generateGuestToken();
    window.localStorage.setItem(GUEST_TOKEN_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return generateGuestToken();
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

const guestToken = getGuestToken();

export const supabase: SupabaseClient<Database> | null =
  supabaseUrl && supabaseKey
    ? createClient<Database>(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
        global: {
          headers: {
            'x-guest-token': guestToken,
          },
        },
      })
    : null;
