import type { MediaCardData } from '@/components/ui/MediaCard';
import type { TmdbCard } from '@/tmdb/catalog';
import { tmdbImageUrl } from '@/tmdb/images';
import type { SearchResult } from '@/types/media';
import { titleHref, tmdbPath } from './routes';

export function tmdbCard(item: TmdbCard): MediaCardData {
  return {
    key: `${item.kind}:${item.tmdbId}`,
    title: item.title,
    href: tmdbPath(item.kind, item.tmdbId),
    posterUrl: tmdbImageUrl(item.posterPath, 'w342'),
    year: item.year,
    rating: item.rating,
  };
}

export function providerCard(item: SearchResult): MediaCardData {
  return {
    key: item.id,
    title: item.displayTitle,
    href: titleHref(item.providerId, item.ref),
    posterUrl: item.posterUrl,
  };
}
