import { fetchProducts } from '@/lib/supabase';
import { slugify } from '@/lib/utils';
import { SITE_URL } from '@/lib/constants';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function sitemap() {
  const products = (await fetchProducts()) || [];
  const urls = new Map();
  for (const p of products) {
    urls.set(`${SITE_URL}/producto/${slugify(p.name)}`, p.updated_at || p.created_at);
  }
  return [
    { url: SITE_URL },
    ...Array.from(urls, ([url, lastModified]) => ({ url, lastModified })),
  ];
}
