import Link from 'next/link';
import { formatPrice, type Package } from '@/content/pricing';

/**
 * A limited campaign package, shown as one wide band rather than a fourth
 * card in the grid.
 *
 * It is deliberately not a peer of the standard three: the price is only open
 * to the people named in `eligibility`, so putting it in the same row would
 * read as a general price cut and undercut the packages everyone else buys.
 * The band states who it is for and, when one is set, the day it ends.
 */
export default function SeasonalOffer({ pkg }: { pkg: Package }) {
  const seasonal = pkg.seasonal;
  if (!seasonal) return null;

  const endsOn = seasonal.endsOn
    ? new Date(`${seasonal.endsOn}T00:00:00Z`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : null;

  return (
    <div className="card relative overflow-hidden border-teal bg-teal/5 ring-2 ring-teal/40 dark:bg-teal/10">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-teal/15 blur-2xl"
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1">
          <span className="chip-seasonal">{seasonal.badge}</span>
          <h3 className="mt-3 text-xl">{pkg.name}</h3>
          <p className="mt-2 max-w-xl text-sm text-navy-700/80 dark:text-slate-300">{pkg.summary}</p>
          <p className="mt-2 text-sm font-semibold text-teal-700 dark:text-teal">
            {seasonal.eligibility}
          </p>

          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {pkg.includes.map((item) => (
              <li key={item} className="flex gap-2">
                <svg
                  viewBox="0 0 20 20"
                  className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-navy-700/90 dark:text-slate-200">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="shrink-0 lg:text-right">
          <p className="font-heading text-4xl font-extrabold text-navy dark:text-white">
            {formatPrice(pkg.price)}
          </p>
          <p className="mt-1 text-sm text-navy-700/70 dark:text-slate-400">
            Delivered in {pkg.turnaround}
          </p>
          {endsOn && (
            <p className="mt-1 text-sm font-semibold text-navy-700 dark:text-slate-200">
              Ends {endsOn}
            </p>
          )}
          <Link href={`/order/?package=${pkg.id}`} className="btn-primary mt-4 w-full lg:w-auto lg:px-8">
            Claim this offer
          </Link>
        </div>
      </div>
    </div>
  );
}
