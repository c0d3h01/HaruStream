import * as cheerio from 'cheerio';
import type { RawPost } from '../_shared';
import { commonHeaders, providerBaseUrl, throwProviderError } from '../_shared';

async function fetchPosts(path: string, signal?: AbortSignal): Promise<RawPost[]> {
  try {
    const baseUrl = providerBaseUrl('anikoto');
    const url = new URL(path, baseUrl);

    const response = await fetch(url.toString(), {
      headers: { ...commonHeaders, Referer: `${baseUrl}/` },
      signal,
    });

    if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);

    const html = await response.text();
    const $ = cheerio.load(html);
    const posts: RawPost[] = [];

    const seen = new Set<string>();

    $('.ani.items .item, .items .item, div.item').each((_, el) => {
      const title =
        $(el).find('.info a.name, .info a.d-title, a.name.d-title').first().text().trim() ||
        $(el).find('.info a.name, a.name.d-title').first().attr('data-jp') ||
        $(el).find('img').attr('alt') ||
        '';

      const linkEl = $(el)
        .find('.info a.name, .info a.d-title, .poster a, a[href*="/watch/"]')
        .first();
      const href = linkEl.attr('href');
      if (!title || !href) return;
      let watchUrl: URL;
      try {
        watchUrl = new URL(href, baseUrl);
      } catch {
        return;
      }
      if (watchUrl.origin !== url.origin || !watchUrl.pathname.startsWith('/watch/')) return;
      if (seen.has(watchUrl.href)) return;
      seen.add(watchUrl.href);

      const image = $(el).find('img').first();
      posts.push({
        title,
        link: watchUrl.href,
        image: image.attr('data-src') || image.attr('src') || '',
      });
    });

    return posts;
  } catch (err) {
    return throwProviderError('Anikoto', 'search', err);
  }
}

export function getSearchPosts({
  query,
  page,
  signal,
}: {
  query: string;
  page: number;
  signal?: AbortSignal;
}): Promise<RawPost[]> {
  return fetchPosts(`/filter?keyword=${encodeURIComponent(query.trim())}&page=${page}`, signal);
}

export function getCatalogPosts({ signal }: { signal?: AbortSignal }): Promise<RawPost[]> {
  return fetchPosts('/filter?page=1', signal);
}
