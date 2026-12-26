import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);
export const incompleteConfiguration = Boolean(url || key) && !configured;
// Independent clients ensure a public page never queries with admin privileges.
export const publicClient = configured ? createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'portfolio-public' }
}) : null;
export const adminClient = configured ? createClient(url, key, {
  auth: { storageKey: 'portfolio-admin', detectSessionInUrl: false }
}) : null;
