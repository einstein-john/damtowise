/**
 * Home page content that is not a project: proof points, working principles,
 * experience and planned writing. Experience comes from the resume; every
 * proof point and principle can be checked in the linked repositories.
 */

export const PROOF_POINTS = [
  { value: '12', label: 'versioned Postgres migrations in the Fitlocka API' },
  { value: '1 txn', label: 'per order: header and line items commit together' },
  { value: 'OTel', label: 'traces exported to Honeycomb, startup cost measured' },
  { value: '3', label: 'backend projects with public code and a full write-up' },
];

export const PRINCIPLES = [
  {
    title: 'Reliability',
    body: 'Multi-step writes run in one transaction. Stock only drops when `stock >= qty` still holds at write time. A payment webhook only moves orders that are still `PENDING`, so a retried delivery is ignored.',
    href: '/projects/fitlocka-backend/#reliability',
    linkLabel: 'See it in the Fitlocka case study',
  },
  {
    title: 'Data modeling',
    body: 'Money is `DECIMAL(12,2)`, never a float. Order lines copy the product name and price so history survives catalog edits. Each foreign key picks `RESTRICT` or `CASCADE` on purpose.',
    href: '/projects/fitlocka-backend/#data-model',
    linkLabel: 'Read the data model',
  },
  {
    title: 'API performance & visibility',
    body: 'OpenTelemetry tracing, with a script that measures what it adds to startup. Paginated list endpoints, compressed responses, tighter rate limits on auth. Large files stream back with `stream.pipeline`.',
    href: '/projects/compressor-service/#performance',
    linkLabel: 'See the streaming service',
  },
];

export const EXPERIENCE = [
  {
    when: 'Dec 2024 – present · Cyprus',
    title: 'Backend Developer, HIBARR Trading',
    body: 'Integrate third-party APIs (Cloudinary, Mailchimp) for content delivery, email marketing and CRM automation. CI/CD with GitHub Actions; Cloudflare for performance.',
  },
  {
    when: 'May 2024 – present · Nigeria (remote)',
    title: 'Web Developer & Designer, Novus Africa',
    body: 'Content-managed websites in WordPress and custom code for brand and event campaigns.',
  },
  {
    when: 'Sep – Oct 2023 · TRNC',
    title: 'Software Developer Intern, Cyprus Codes',
    body: 'Next.js and TypeScript web features, a Kotlin Android app, and backend and frontend services alongside senior developers.',
  },
  {
    when: '2019 – 2023',
    title: 'BSc Computer Engineering, Cyprus International University',
    body: 'Final-year project: an Android and iOS app to communicate with and control a baggage handling system.',
  },
];

export const PLANNED_POSTS = [
  {
    title: "Why my webhook ignores orders that aren't PENDING",
    body: 'Idempotency with one status check, and where it still races.',
  },
  {
    title: 'What OpenTelemetry costs at startup',
    body: 'Measuring boot time with and without auto-instrumentation.',
  },
  {
    title: 'Snapshotting prices on order lines',
    body: 'Why order_items copies the name and unit price.',
  },
];
