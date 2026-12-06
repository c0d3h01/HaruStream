import { Shell } from '@/components/layout/Shell';

export default function Loading() {
  return (
    <Shell>
      <div className="content-gutter pt-4 sm:pt-6" role="status">
        <span className="sr-only">Loading page</span>
        <div
          className="detail-stage min-h-[20rem] p-6 motion-safe:animate-pulse sm:p-12"
          aria-hidden="true"
        >
          <div className="mt-14 h-10 max-w-xs rounded-full bg-muted" />
          <div className="mt-5 h-4 max-w-sm rounded-full bg-muted" />
          <div className="mt-3 h-4 max-w-[14rem] rounded-full bg-muted" />
        </div>
      </div>
    </Shell>
  );
}
