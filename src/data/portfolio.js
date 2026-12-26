import { publicClient, adminClient } from '@/lib/supabase';
export const tables = ['profiles','experiences','education','projects','skill_categories','skills','certifications','social_links'];

export async function loadPortfolio(admin = false) {
  const client = admin ? adminClient : publicClient;
  if (!client) {
    if (admin) throw new Error('Configure Supabase first.');
    if (import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) throw new Error('Incomplete Supabase configuration.');
    return (await import('./original.json')).default;
  }
  const entries = await Promise.all(tables.map(async table => {
    let query = client.from(table).select('*');
    if (table !== 'profiles') {
      if (!admin) query = query.eq('is_published', true);
      query = query.order('sort_order').order('id');
    }
    const { data, error } = await query;
    if (error) throw new Error(table + ': ' + error.message);
    return [table, data];
  }));
  const result = Object.fromEntries(entries);
  if (!admin && !result.profiles.length) throw new Error('The portfolio profile is missing. Run seed.sql.');
  return result;
}

export function safeUrl(value, local = false) {
  if (typeof value !== 'string') return '';
  if (local && /^\/(?![\\/])[^\\\s]*$/.test(value)) return value;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

export async function saveRecord(table, record) {
  if (!tables.includes(table)) throw new Error('Unknown section.');
  const { id, ...fields } = record;
  const q = id ? adminClient.from(table).update(fields).eq('id', id) : adminClient.from(table).insert(fields);
  const { data, error } = await q.select().single();
  if (error) throw error;
  return data;
}

export async function deleteRecord(table, id) {
  if (!tables.includes(table) || table === 'profiles') throw new Error('This record cannot be removed.');
  const { error } = await adminClient.from(table).delete().eq('id', id).select().single();
  if (error) throw error;
}

const accepted = { 'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp', 'image/gif':'gif', 'application/pdf':'pdf' };
export async function uploadMedia(file, kind) {
  if (!file || !accepted[file.type] || (kind === 'resume' ? file.type !== 'application/pdf' : !file.type.startsWith('image/'))) throw new Error('Choose a supported image or PDF file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Maximum file size is 10 MB.');
  const path = kind + '/' + crypto.randomUUID() + '.' + accepted[file.type];
  const bucket = adminClient.storage.from('portfolio-media');
  const { error } = await bucket.upload(path, file, { upsert: false, contentType: file.type, cacheControl: '3600' });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
