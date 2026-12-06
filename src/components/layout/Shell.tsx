import { Aperture } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SiteNav } from './SiteNav';

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="min-h-dvh w-full overflow-x-clip">
        <header
          className="site-header sticky top-0 z-40"
          style={{ viewTransitionName: 'site-header' }}
        >
          <div className="content-gutter flex h-16 items-center justify-between gap-6 sm:h-20">
            <Link href="/" className="brand" aria-label="HaruStream home">
              <span className="brand-mark">
                <Aperture aria-hidden="true" size={21} />
              </span>
              <span>
                haru<span className="text-primary">stream</span>
              </span>
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="main-content" className="relative z-page min-h-[80svh] w-full pb-28 md:pb-16">
          {children}
        </main>
      </div>
    </>
  );
}
