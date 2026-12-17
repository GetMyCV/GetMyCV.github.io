/**
 * Where the order API lives.
 *
 * One value, read by both the code that fetches and the Content Security
 * Policy that has to allow the fetch. They used to be separate: the policy
 * read `NEXT_PUBLIC_API_BASE` while the fetch read `NEXT_PUBLIC_ORDERS_API`,
 * so the Worker's origin never reached `connect-src` and the browser refused
 * every order with nothing but a console message to show for it.
 *
 * The URL is not a secret — it is a public endpoint that validates and rate
 * limits on its own — so the deployed Worker is the committed default. A build
 * can still override it with NEXT_PUBLIC_ORDERS_API, which is what a fork or a
 * staging copy would do.
 */
const DEFAULT_ORDERS_API = 'https://getmycv-orders.inbox-ashen.workers.dev';

/**
 * No trailing slash: every caller appends its own path.
 *
 * `||`, not `??`. GitHub Actions turns an unset secret or variable into an
 * empty string rather than leaving it out, so the build sees
 * NEXT_PUBLIC_ORDERS_API='' and `??` keeps it — which published a site that
 * pointed at no Worker at all, while a local build, where the variable is
 * genuinely absent, looked right. Whitespace is treated the same way.
 */
const configured = process.env.NEXT_PUBLIC_ORDERS_API?.trim();

export const ORDERS_API = (configured || DEFAULT_ORDERS_API).replace(/\/$/, '');

/**
 * The origin to put in `connect-src`, or '' when orders are not going to a
 * Worker at all. Deliberately derived from ORDERS_API rather than read from
 * the environment a second time.
 */
export const ORDERS_ORIGIN = (() => {
  if (!ORDERS_API) return '';
  try {
    return new URL(ORDERS_API).origin;
  } catch {
    return '';
  }
})();
