export type PackageId = 'starter' | 'professional' | 'premium' | 'internship-christmas';

/**
 * What makes a package a limited campaign rather than part of the standard
 * range: who may buy it, and when it stops. A seasonal package is kept out of
 * the main three-card grid and out of the "from" price in the hero, because
 * nobody outside `eligibility` can actually buy it at that price.
 */
export type Seasonal = {
  /** Short label on the badge, e.g. "Christmas offer". */
  badge: string;
  /** Who the price is for, shown wherever the package can be chosen. */
  eligibility: string;
  /**
   * Last day the price is honoured, as YYYY-MM-DD, or null while it is open
   * ended. Setting a date shows it on the offer and in the structured data.
   */
  endsOn: string | null;
};

export type Package = {
  id: PackageId;
  name: string;
  /** Price in whole Sri Lankan rupees. Set to null while the price is still to be decided. */
  price: number | null;
  turnaround: string;
  summary: string;
  includes: string[];
  revisions: number;
  popular?: boolean;
  /** Set on a limited campaign package; absent on the standard range. */
  seasonal?: Seasonal;
  /**
   * Stripe Price for this package (LKR, one-time). Public, safe to commit.
   * null while card payments are switched off.
   */
  stripePriceId: string | null;
  /**
   * Stripe Payment Link for this package, used for card payments when the
   * Worker is not deployed. It offers every add-on as an optional extra.
   * null switches the "Pay by card" button off for this package.
   */
  paymentLink: string | null;
};

/**
 * Single source of truth for prices. The pricing page, the home page preview
 * and the order form all read from here, so the numbers can never drift apart.
 *
 * These are the live prices, in Sri Lankan rupees. Changing a number here
 * changes it everywhere, including the total the order form writes to the
 * database.
 *
 * Card payments are off: every stripePriceId and paymentLink is null, so the
 * "Pay by card" button does not appear and customers pay by bank transfer. To
 * switch cards back on, create (or un-archive) an LKR Price and Payment Link
 * on each product in Stripe and paste the ids in here and into STRIPE_PRICES
 * in worker/src/index.ts. Stripe prices cannot be edited, so a change to a
 * number here always means a new Price there.
 */
export const packages: Package[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 4500,
    stripePriceId: null,
    paymentLink: null,
    turnaround: '3 days',
    summary: 'A clean, ATS-friendly CV that gets past the filters.',
    revisions: 1,
    includes: [
      'Professional ATS-friendly CV',
      'PDF and editable Word file',
      'Keyword tuning for your target role',
      '1 round of revisions',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 8500,
    stripePriceId: null,
    paymentLink: null,
    turnaround: '5 days',
    summary: 'Everything in Starter, plus the extras recruiters actually read.',
    revisions: 2,
    popular: true,
    includes: [
      'Everything in Starter',
      'Tailored cover letter',
      'LinkedIn profile makeover',
      '2 rounds of revisions',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 17500,
    stripePriceId: null,
    paymentLink: null,
    turnaround: '7–10 days',
    summary: 'Your own portfolio website, live on the internet.',
    revisions: 3,
    includes: [
      'Everything in Professional',
      'Personal portfolio website on GitHub Pages',
      'Custom subdomain setup',
      '3 rounds of revisions',
    ],
  },
];

export type AddOn = {
  id: string;
  name: string;
  price: number;
  description: string;
  /** Stripe Price for this add-on (LKR, one-time), or null while cards are off. */
  stripePriceId: string | null;
};

export const addOns: AddOn[] = [
  {
    id: 'express',
    name: 'Express delivery',
    price: 3000,
    stripePriceId: null,
    description: 'Your order moves to the front of the queue and ships in 48 hours.',
  },
  {
    id: 'domain',
    name: 'Custom domain setup',
    price: 2500,
    stripePriceId: null,
    description: 'We point your own domain (e.g. yourname.lk) at your portfolio. Domain fee not included.',
  },
  {
    id: 'revision',
    name: 'Extra revision round',
    price: 1500,
    stripePriceId: null,
    description: 'One more round of edits after your included revisions are used.',
  },
  {
    id: 'maintenance',
    name: 'Portfolio maintenance (1 year)',
    price: 6000,
    stripePriceId: null,
    description: 'Content updates and fixes on your portfolio site for twelve months.',
  },
];

/**
 * Whether anything can be paid by card. False while every Payment Link is
 * null, which is what keeps the order pages from offering a card option that
 * is not there. Filling the links back in turns the copy back on by itself.
 */
export const cardPaymentsEnabled = packages.some((p) => p.paymentLink !== null);

/**
 * Limited campaign packages. Deliberately a separate list: `packages` is the
 * standard range that the hero, the home page and the pricing grid are built
 * from, and a student-only Christmas price does not belong in any of those.
 */
export const seasonalPackages: Package[] = [
  {
    id: 'internship-christmas',
    name: 'Internship Christmas Offer',
    price: 3500,
    stripePriceId: null,
    paymentLink: null,
    turnaround: '5 days',
    summary: 'A CV and a matching cover letter, written for your first internship application.',
    revisions: 1,
    includes: [
      'Professional ATS-friendly CV',
      'Tailored cover letter',
      'PDF and editable Word file',
      '1 round of revisions',
    ],
    seasonal: {
      badge: 'Christmas offer',
      eligibility: 'For undergraduates starting an internship next year.',
      endsOn: null,
    },
  },
];

/** Every package that can be ordered, standard range first. */
export const allPackages: Package[] = [...packages, ...seasonalPackages];

export const getPackage = (id: string) => allPackages.find((p) => p.id === id);
export const getAddOn = (id: string) => addOns.find((a) => a.id === id);

export const formatPrice = (value: number | null) =>
  value === null
    ? 'Ask us'
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'LKR',
        currencyDisplay: 'code',
        maximumFractionDigits: 0,
      }).format(value);

export const calculateTotal = (packageId: string, addOnIds: string[]) => {
  const pkg = getPackage(packageId);
  const base = pkg?.price ?? 0;
  const extras = addOnIds.reduce((sum, id) => sum + (getAddOn(id)?.price ?? 0), 0);
  return base + extras;
};
