'use client';

import { useEffect, useRef } from 'react';
import { Shell } from '@/components/layout/Shell';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const reloaded = useRef(false);
  useEffect(() => {
    // biome-ignore lint/suspicious/noConsole: logging the boundary error is intentional so it reaches the browser console/devtools.
    console.error(error);
    // A deploy invalidates cached chunks — reload once to pick up the new build.
    const staleChunk =
      error.name === 'ChunkLoadError' ||
      /chunk\s*load|loading chunk|dynamically imported module/i.test(error.message);
    if (staleChunk && !reloaded.current) {
      reloaded.current = true;
      window.location.reload();
    }
  }, [error]);
  return (
    <Shell>
      <div className="content-gutter pt-4 sm:pt-6">
        <section className="page-intro">
          <h1>Something went wrong</h1>
          <p className="mt-4 text-muted-foreground">Try loading the page again.</p>
          <Button className="mt-6" onClick={reset}>
            Try again
          </Button>
        </section>
      </div>
    </Shell>
  );
}
