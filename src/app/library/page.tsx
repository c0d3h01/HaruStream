import { Shell } from '@/components/layout/Shell';
import { LibraryView } from '@/components/library/LibraryView';
import { DirectionalTransition } from '@/components/transitions/DirectionalTransition';
import { isTmdbConfigured } from '@/tmdb/client';

export const dynamic = 'force-dynamic';

export default function LibraryPage() {
  return (
    <Shell>
      <DirectionalTransition>
        <LibraryView useTmdb={isTmdbConfigured()} />
      </DirectionalTransition>
    </Shell>
  );
}
