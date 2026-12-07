import Link from 'next/link';

export function ConfigNotice() {
  return (
    <section className="mx-auto grid max-w-2xl place-items-center px-6 py-24 text-center">
      <div>
        <h1 className="font-heading text-2xl tracking-[-0.01em] text-foreground">
          Title details unavailable
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Search the providers to find this title.
        </p>
        <Link
          href="/search"
          className="mt-5 inline-block text-sm font-semibold text-primary hover:underline"
        >
          Search titles
        </Link>
      </div>
    </section>
  );
}
