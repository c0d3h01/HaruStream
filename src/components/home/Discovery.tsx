import { ArrowDown, ArrowRight, Bookmark, Search, SlidersHorizontal } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { buttonClassName } from '@/components/ui/button';

const destinations = [
  { href: '/search', label: 'Search', description: 'Find a film, series, or anime.', icon: Search },
  {
    href: '/library',
    label: 'My list',
    description: 'Return to the titles you saved.',
    icon: Bookmark,
  },
  {
    href: '/settings',
    label: 'Settings',
    description: 'Set up playback your way.',
    icon: SlidersHorizontal,
  },
] as const;

export function DiscoveryCover({ catalogAvailable = false }: { catalogAvailable?: boolean }) {
  return (
    <section className="discovery-cover" aria-labelledby="discovery-heading">
      <Image
        src="/art/discovery.webp"
        alt=""
        fill
        priority
        sizes="(max-width: 768px) 100vw, 1400px"
        className="discovery-art"
      />
      <div className="discovery-copy">
        <p className="editorial-label">Film, television &amp; anime</p>
        <h1 id="discovery-heading">
          Find your
          <br />
          <em>next story.</em>
        </h1>
        <p>Discover something to watch, or come back to a favorite.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/search" className={buttonClassName({ className: 'h-12 gap-2 px-5' })}>
            <Search size={17} aria-hidden="true" /> Search titles
          </Link>
          {catalogAvailable ? (
            <a
              href="#featured"
              className={buttonClassName({ variant: 'outline', className: 'h-12 gap-2 px-5' })}
            >
              Explore catalog <ArrowDown size={16} aria-hidden="true" />
            </a>
          ) : (
            <Link
              href="/library"
              className={buttonClassName({ variant: 'outline', className: 'h-12 gap-2 px-5' })}
            >
              My list <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function DiscoveryLinks() {
  return (
    <div className="discovery-links">
      {destinations.map(({ href, label, description, icon: Icon }) => (
        <Link key={href} href={href} transitionTypes={['nav-forward']}>
          <span className="discovery-icon">
            <Icon size={22} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <strong>{label}</strong>
            <small>{description}</small>
          </span>
          <ArrowRight className="discovery-arrow" size={19} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
