import { CircleAlert } from 'lucide-react';

interface ConfigNoticeProps {
  error?: unknown;
  compact?: boolean;
}

export function ConfigNotice({ error, compact = false }: ConfigNoticeProps = {}) {
  return (
    <section className={compact ? 'mt-6' : 'content-gutter mt-8'}>
      <div className="state-panel flex items-start gap-4">
        <CircleAlert className="mt-0.5 shrink-0 text-primary" size={20} aria-hidden="true" />
        <div>
          <h2 className="font-semibold text-foreground">
            {error ? 'Catalog error' : 'Catalog unavailable'}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {error
              ? 'Something went wrong loading catalog data. Please try again later.'
              : 'Set a TMDB API key on the server to load artwork and listings.'}
          </p>
        </div>
      </div>
    </section>
  );
}
