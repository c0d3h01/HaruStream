'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

export function CatalogRail({
  heading,
  headingId,
  children,
}: {
  heading: string;
  headingId: string;
  children: ReactNode;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const viewport = rail.current;
    if (!viewport) return;
    const update = () => {
      const start = viewport.scrollLeft <= 1;
      const end = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;
      setEdges((previous) =>
        previous.start === start && previous.end === end ? previous : { start, end },
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    viewport.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      viewport.removeEventListener('scroll', update);
    };
  }, []);

  function move(direction: -1 | 1) {
    const viewport = rail.current;
    if (!viewport) return;
    viewport.scrollBy({
      left: direction * viewport.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  return (
    <section className="min-w-0" aria-labelledby={headingId}>
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id={headingId} className="font-heading text-2xl tracking-tight sm:text-4xl">
          {heading}
        </h2>
        <div className="flex shrink-0 gap-1.5">
          <Button
            variant="outline"
            size="icon"
            aria-label={`Previous ${heading.toLowerCase()}`}
            disabled={edges.start}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={`Next ${heading.toLowerCase()}`}
            disabled={edges.end}
            onClick={() => move(1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div
        ref={rail}
        className="scrollbar-thin min-w-0 snap-x snap-proximity overflow-x-auto px-1 py-2"
      >
        <div className="flex w-max gap-3 sm:gap-4">{children}</div>
      </div>
    </section>
  );
}
