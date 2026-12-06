'use client';

import { Bookmark, Compass, Search, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Browse', icon: Compass },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/library', label: 'My list', icon: Bookmark },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="site-nav">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? 'page' : undefined}
          transitionTypes={['nav-forward']}
        >
          <Icon size={17} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
