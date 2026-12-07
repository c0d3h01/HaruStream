import { listProviders } from '@/providers/registry';
import type { SearchResult } from '@/types/media';
import { rawPostSchema } from '@/validations/provider';
import { runFanout } from './fanout';
import { mapPosts } from './normalize';
import { cached, callProvider } from './provider';

export interface CatalogRail {
  key: string;
  heading: string;
  items: SearchResult[];
}

interface FeaturedResult {
  rails: CatalogRail[];
}

/**
 * Aggregate each provider’s browse feed. One unavailable provider does not
 * block the other rails. The result is cached for 5 minutes.
 */
export async function featured(signal?: AbortSignal): Promise<FeaturedResult> {
  return cached(
    'catalog:featured',
    300_000,
    async () => {
      const providers = listProviders().filter((p) => p.getCatalogPosts);
      if (providers.length === 0) return { rails: [] };

      const results = await runFanout(providers, (provider, providerSignal) =>
        callProvider({
          providerId: provider.id,
          op: 'catalog',
          schema: rawPostSchema.array(),
          invoke: (p, ps) => p.getCatalogPosts?.({ signal: ps }) ?? Promise.resolve([]),
          map: (parsed, p) => mapPosts(parsed, p.id, p.name),
          signal: providerSignal,
        }),
      );

      const rails: CatalogRail[] = [];
      for (const result of results) {
        const items = result.value ?? [];
        if (items.length > 0) {
          rails.push({
            key: result.provider.id,
            heading: result.provider.name,
            items: items.slice(0, 20),
          });
        }
      }
      return { rails };
    },
    signal,
  );
}
