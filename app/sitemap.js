import { fetchProducts } from '@/lib/supabase';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

const BASE = 'https://servisuca.vercel.app';

export default async function sitemap() {
  const products = (await fetchProducts()) || [];
  const urls = new Map();
  for (const p of products) {
    urls.set(`${BASE}/producto/${slugify(p.name)}`, p.updated_at || p.created_at);
  }
  return [
    { url: BASE },
    ...Array.from(urls, ([url, lastModified]) => ({ url, lastModified })),
  ];
}
