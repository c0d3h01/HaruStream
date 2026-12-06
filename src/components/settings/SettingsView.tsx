'use client';

import { PlaybackSettings } from '@/components/settings/PlaybackSettings';
import { useSettings } from '@/lib/storage';

export function SettingsView() {
  const { settings, update } = useSettings();
  return (
    <section className="content-gutter pt-4 sm:pt-6">
      <div className="page-intro">
        <h1>Settings</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          {'These preferences stay in your browser. Nothing here is sent to a server.'}
        </p>
      </div>
      <PlaybackSettings
        autoAdvance={settings.autoAdvance}
        onAutoAdvanceChange={(enabled) => update({ autoAdvance: enabled })}
      />
    </section>
  );
}
