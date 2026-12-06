import { useId } from 'react';
import { MediaCard } from '@/components/ui/MediaCard';
import { tmdbPath } from '@/lib/routes';
import type { TmdbCard } from '@/tmdb/catalog';
import { tmdbImageUrl } from '@/tmdb/images';
import { CatalogRail } from './CatalogRail';

export interface TmdbSection {
  key: string;
  heading: string;
  items: TmdbCard[];
}

export function TmdbRails({ sections }: { sections: TmdbSection[] }) {
  const baseId = useId();
  return (
    <div className="home-rails mt-10 flex min-w-0 flex-col gap-16 sm:mt-14 sm:gap-20">
      {sections.map((section, sectionIndex) => {
        const headingId = `${baseId}-tmdb-${sectionIndex}`;
        if (section.items.length === 0) return null;
        return (
          <CatalogRail key={section.key} headingId={headingId} heading={section.heading}>
            {section.items.map((item, index) => {
              const dedupeKey = `${item.kind}:${item.tmdbId}`;
              return (
                <div
                  key={dedupeKey}
                  data-rail-card
                  className="w-35 shrink-0 snap-start sm:w-44 lg:w-50.5"
                >
                  <MediaCard
                    card={{
                      key: dedupeKey,
                      title: item.title,
                      href: tmdbPath(item.kind, item.tmdbId),
                      posterUrl: item.posterPath
                        ? tmdbImageUrl(item.posterPath, 'w342')
                        : undefined,
                      year: item.year,
                      rating: item.rating,
                    }}
                    priority={sectionIndex === 0 && index < 4}
                  />
                </div>
              );
            })}
          </CatalogRail>
        );
      })}
    </div>
  );
}
