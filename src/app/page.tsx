import { Suspense, ViewTransition } from 'react';
import { ContinueWatchingRail } from '@/components/home/ContinueWatchingRail';
import { Shell } from '@/components/layout/Shell';
import { type HeroSlide, TmdbHero } from '@/components/tmdb/TmdbHero';
import { DirectionalTransition } from '@/components/transitions/DirectionalTransition';
import { MediaRails, type MediaSection } from '@/components/ui/MediaRails';
import { providerCard, tmdbCard } from '@/lib/catalog-cards';
import { featured } from '@/services/catalog';
import { getDetails, getRail } from '@/tmdb/catalog';
import { isTmdbConfigured } from '@/tmdb/client';

export const dynamic = 'force-dynamic';

function HomeRailsSkeleton() {
  return (
    <div className="content-gutter mt-8" aria-hidden="true">
      <div className="h-64 rounded-lg border border-border bg-card" />
    </div>
  );
}

async function HomeRails() {
  const [trendingMovies, trendingSeries, topMovies, topSeries, popularMovies] = await Promise.all([
    getRail('movie', 'trending'),
    getRail('tv', 'trending'),
    getRail('movie', 'topRated'),
    getRail('tv', 'topRated'),
    getRail('movie', 'popular'),
  ]);
  const sections: MediaSection[] = [
    {
      key: 'trending-movies',
      eyebrow: 'Trending now',
      heading: 'Trending movies',
      items: trendingMovies.slice(0, 14).map(tmdbCard),
    },
    {
      key: 'trending-series',
      heading: 'Trending series',
      items: trendingSeries.slice(0, 14).map(tmdbCard),
    },
    { key: 'top-movies', heading: 'Top rated movies', items: topMovies.slice(0, 14).map(tmdbCard) },
    { key: 'top-series', heading: 'Top rated series', items: topSeries.slice(0, 14).map(tmdbCard) },
    {
      key: 'popular-movies',
      heading: 'Popular movies',
      items: popularMovies.slice(0, 14).map(tmdbCard),
    },
  ];
  return <MediaRails sections={sections} />;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

async function ProviderRails() {
  const { rails } = await featured();
  if (!rails.length) {
    return (
      <p className="mt-8 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
        The provider catalogs are unavailable right now. You can still try searching for a title.
      </p>
    );
  }
  return (
    <MediaRails
      sections={rails.map((rail) => ({ ...rail, items: rail.items.map(providerCard) }))}
    />
  );
}

async function loadTmdbSlides(): Promise<HeroSlide[]> {
  const top = (await getRail('movie', 'trending')).slice(0, 5);
  const details = await Promise.all(
    top.map((entry) => withTimeout(getDetails('movie', entry.tmdbId), 1500).catch(() => null)),
  );
  return top.map((card, i) => ({ card, detail: details[i] ?? null }));
}

export default async function Home() {
  const slides = isTmdbConfigured() ? await loadTmdbSlides().catch(() => []) : [];
  const useTmdb = slides.length > 0;

  return (
    <Shell>
      <DirectionalTransition>
        <div>
          {useTmdb ? (
            <TmdbHero slides={slides} />
          ) : (
            <div className="content-gutter pt-10 sm:pt-16">
              <h1 className="font-heading text-5xl sm:text-6xl">Browse</h1>
            </div>
          )}
          <div className="content-gutter">
            <ContinueWatchingRail useTmdb={useTmdb} />
          </div>
          <Suspense
            fallback={
              <ViewTransition exit="slide-down" default="none">
                <HomeRailsSkeleton />
              </ViewTransition>
            }
          >
            <ViewTransition enter="slide-up" default="none">
              <div className="content-gutter">{useTmdb ? <HomeRails /> : <ProviderRails />}</div>
            </ViewTransition>
          </Suspense>
        </div>
      </DirectionalTransition>
    </Shell>
  );
}
