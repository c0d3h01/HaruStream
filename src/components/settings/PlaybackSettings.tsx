type PlaybackSettingsProps = {
  autoAdvance: boolean;
  onAutoAdvanceChange: (enabled: boolean) => void;
};

export function PlaybackSettings({ autoAdvance, onAutoAdvanceChange }: PlaybackSettingsProps) {
  return (
    <section className="state-panel mt-5" aria-labelledby="playback-heading">
      <h2 id="playback-heading" className="font-heading text-3xl">
        Playback
      </h2>
      <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4">
        <span className="min-w-0">
          <span className="text-sm font-medium">{'Auto-play next episode'}</span>
          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
            {'Start the next episode automatically when this one ends.'}
          </span>
        </span>
        <span className="relative shrink-0">
          <input
            type="checkbox"
            role="switch"
            aria-checked={autoAdvance}
            checked={autoAdvance}
            onChange={(event) => onAutoAdvanceChange(event.target.checked)}
            className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none block h-7 w-12 rounded-full border border-input bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 left-1 size-5 rounded-full bg-muted-foreground transition-transform peer-checked:translate-x-5 peer-checked:bg-primary-foreground motion-reduce:transition-none"
          />
        </span>
      </label>
    </section>
  );
}
