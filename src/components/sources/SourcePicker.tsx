'use client';

import { Play, RotateCcw, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { watchHref } from '@/lib/routes';
import type { ScoredCandidate } from '@/services/resolve';
import type { TmdbKind } from '@/tmdb/catalog';
import { CandidateList } from './CandidateList';
import { type ResolveState, useResolveCandidates } from './useResolveCandidates';

function CandidateSkeleton() {
  return (
    <div role="status" aria-label="Finding a playable stream">
      <span className="sr-only">{'Finding a playable stream…'}</span>
      <ul className="space-y-2" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <li
            key={index}
            className="flex min-h-16 animate-pulse items-center gap-3 rounded-lg border border-border px-3 py-2.5"
          >
            <div className="size-12 shrink-0 rounded-md bg-muted" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-24 rounded-md bg-muted" />
              <div className="h-3.5 w-3/4 rounded-md bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResolveError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-border px-4 py-5 text-center">
      <p className="text-sm text-muted-foreground">{"Couldn't reach providers"}</p>
      <Button variant="outline" size="sm" onClick={onRetry} className="mt-3 gap-1.5">
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {'Try again'}
      </Button>
    </div>
  );
}

interface SourcePickerProps {
  kind: TmdbKind;
  tmdbId: number;
  title: string;
  originalTitle?: string;
  year?: string;
  fallbackPosterUrl?: string;
  presentation: 'popover' | 'inline';
  className?: string;
}

export function SourcePicker({
  kind,
  tmdbId,
  title,
  originalTitle,
  year,
  fallbackPosterUrl,
  presentation,
  className,
}: SourcePickerProps) {
  const router = useRouter();
  const { state, load } = useResolveCandidates(kind, tmdbId, title, originalTitle, year);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const headingId = useId();

  useEffect(() => {
    if (presentation === 'inline') load();
  }, [presentation, load]);

  const play = useCallback(
    (candidate: ScoredCandidate) => {
      dialog.current?.close();
      router.push(
        `${watchHref(candidate.providerId, candidate.ref)}?tmdbKind=${kind}&tmdbId=${tmdbId}`,
        { transitionTypes: ['nav-forward'] },
      );
    },
    [kind, router, tmdbId],
  );

  if (presentation === 'inline') {
    return (
      <ResolveBody
        state={state}
        onRetry={load}
        kind={kind}
        tmdbId={tmdbId}
        fallbackPosterUrl={fallbackPosterUrl}
        onPlay={play}
      />
    );
  }

  return (
    <>
      <Button
        ref={trigger}
        aria-expanded={open}
        aria-controls={dialogId}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
          load();
        }}
        className={`h-12 gap-2.5 px-6 text-[0.95rem] ${className ?? ''}`}
      >
        <Play className="size-4 fill-current" aria-hidden="true" />
        Watch
      </Button>
      <dialog
        id={dialogId}
        ref={dialog}
        aria-labelledby={headingId}
        className="source-dialog"
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
        onPointerDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id={headingId} className="font-heading text-3xl">
              Choose a source
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{title}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close source picker"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>
        {open ? (
          <ResolveBody
            state={state}
            onRetry={load}
            kind={kind}
            tmdbId={tmdbId}
            fallbackPosterUrl={fallbackPosterUrl}
            onPlay={play}
          />
        ) : null}
      </dialog>
    </>
  );
}

function ResolveBody({
  state,
  onRetry,
  kind,
  tmdbId,
  fallbackPosterUrl,
  onPlay,
}: {
  state: ResolveState;
  onRetry: () => void;
  kind: TmdbKind;
  tmdbId: number;
  fallbackPosterUrl?: string;
  onPlay: (candidate: ScoredCandidate) => void;
}) {
  if (state.status === 'idle' || state.status === 'loading') return <CandidateSkeleton />;
  if (state.status === 'error') return <ResolveError onRetry={onRetry} />;
  return (
    <CandidateList
      candidates={state.body.candidates}
      best={state.body.best}
      tmdb={{ kind, id: tmdbId }}
      fallbackPosterUrl={fallbackPosterUrl}
      onPlay={onPlay}
    />
  );
}
