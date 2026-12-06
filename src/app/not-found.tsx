import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Shell } from '@/components/layout/Shell';
import { buttonClassName } from '@/components/ui/button';

export default function NotFound() {
  return (
    <Shell>
      <div className="content-gutter pt-4 sm:pt-6">
        <section className="page-intro">
          <p className="editorial-label mb-3">Error 404</p>
          <h1>Page not found</h1>
          <p className="mt-4 text-muted-foreground">This link may have moved or expired.</p>
          <Link href="/" className={buttonClassName({ className: 'mt-6 gap-2' })}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to Browse
          </Link>
        </section>
      </div>
    </Shell>
  );
}
