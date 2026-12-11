import { PERSON, SITE, absoluteUrl } from './site';

/**
 * Project registry. Drives the home page case study cards, the /projects/:slug
 * pages, the sitemap and the JSON-LD — one entry, no duplicated strings.
 *
 * Every claim in here was checked against the project's own repository. These
 * are self-directed projects: say so, and never describe them as client or
 * production work. Inline `backticks` render as code.
 */

export interface CaseStudySection {
  /** Anchor id, also used for the table of contents and analytics. */
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Short titled cards, for two to four parallel decisions. */
  cards?: Array<{ title: string; body: string }>;
  /** A left-to-right flow of named steps, e.g. a request path. */
  flow?: string[];
  code?: { caption: string; source: string };
  /** Paragraphs shown after the code, cards or flow. */
  after?: string[];
  /** Visually set apart (used for "What I'd fix next"). */
  highlight?: boolean;
}

export interface CaseStudy {
  readingMinutes: number;
  /** One-line headline for the case study page's <h1>. */
  headline: string;
  intro: string;
  facts: Array<{ label: string; value: string }>;
  sections: CaseStudySection[];
}

export interface Project {
  slug: string;
  title: string;
  /** Card description, 140–200 characters. */
  summary: string;
  /** Meta description for the project page. */
  description: string;
  stack: string[];
  githubUrl: string;
  /** Canonical path for the dedicated project page. */
  path: string;
  caseStudy: CaseStudy;
}

export const PROJECTS: Project[] = [
  {
    slug: 'fitlocka-backend',
    title: 'Fitlocka commerce API',
    summary:
      'Catalog, carts, orders and payments behind API-key and JWT auth. The case study walks the data model, the transaction boundaries and the gaps I found reviewing my own code.',
    description:
      'Case study: a TypeScript, Express and PostgreSQL commerce API built as a self-directed project. Data model, transactions, idempotent webhooks, OpenTelemetry tracing, and what I would fix next.',
    stack: ['TypeScript', 'Express', 'Sequelize', 'PostgreSQL', 'OpenTelemetry'],
    githubUrl: 'https://github.com/einstein-john/fitloka-backend',
    path: '/projects/fitlocka-backend/',
    caseStudy: {
      readingMinutes: 8,
      headline: 'Fitlocka commerce API: keeping orders, stock and payments consistent',
      intro:
        'A TypeScript and Express API on PostgreSQL with a catalog, carts, orders and payments, behind API-key and JWT auth. I built it on my own to practise, end to end, the backend patterns I was learning at work.',
      facts: [
        { label: 'Type', value: 'Self-directed project' },
        { label: 'Role', value: 'Sole developer' },
        { label: 'Stack', value: 'TS · Express · Sequelize · Postgres' },
        { label: 'Code', value: 'fitloka-backend' },
      ],
      sections: [
        {
          id: 'context',
          heading: 'Context',
          paragraphs: [
            'At work I integrate third-party APIs into existing systems. I wanted to own a whole backend myself: the schema, the auth, the money and the failure cases. A small fitness-shop API was a big enough domain to hit real problems without a client attached.',
            "The hard part isn't the endpoints. It's making sure an order, its line items, the stock count and the payment record never disagree with each other.",
          ],
        },
        {
          id: 'architecture',
          heading: 'Architecture',
          paragraphs: [
            'Each layer has one job, and repositories sit behind interfaces, so a service never touches a Sequelize model directly.',
          ],
          flow: [
            'middleware',
            'routes + Joi',
            'controllers',
            'services',
            'repositories',
            'PostgreSQL',
          ],
          after: [
            'Middleware covers the API key, JWT, an admin check, bot protection, rate limits, upload limits, helmet and compression.',
          ],
        },
        {
          id: 'data-model',
          heading: 'Data model',
          paragraphs: [
            'Twelve versioned migrations build the schema. Three decisions carry most of the weight:',
          ],
          cards: [
            {
              title: 'Money as DECIMAL(12,2)',
              body: 'Totals, prices and payment amounts never pass through floating point.',
            },
            {
              title: 'Snapshot on order lines',
              body: '`order_items` stores `productName` and `unitPrice`, so renaming or repricing a product cannot rewrite past orders.',
            },
            {
              title: 'Deletes chosen per key',
              body: 'A user with orders cannot be deleted (`RESTRICT`); deleting an order takes its items and payments with it (`CASCADE`).',
            },
          ],
          after: [
            'Statuses are Postgres ENUMs, and unique constraints stop duplicate cart lines and duplicate product images.',
          ],
        },
        {
          id: 'reliability',
          heading: 'Reliability',
          paragraphs: [
            'An order and all its line items are written inside one transaction, then read back in that same transaction, so a client never sees half an order.',
          ],
          code: {
            caption: 'src/repositories/order.repository.ts (trimmed)',
            source: `return sequelize.transaction(async (t) => {
  const order = await Order.create({ ... }, { transaction: t });
  for (const line of input.lines) {
    await OrderItem.create({ orderId: order.id, ... }, { transaction: t });
  }
  return Order.findByPk(order.id, { include: ['items'], transaction: t });
});`,
          },
          after: [
            'Stock is decremented with a conditional update, `WHERE stock >= quantity`, so the database refuses to go negative even if two checkouts read the same count.',
            'The payment webhook only marks an order `PAID` if it is still `PENDING`. Providers retry webhooks, and a repeated delivery becomes a no-op instead of a second stock decrement.',
          ],
        },
        {
          id: 'performance',
          heading: 'Performance and visibility',
          bullets: [
            'OpenTelemetry auto-instrumentation exports traces to Honeycomb, so a slow request shows which query or call it waited on.',
            'Tracing is not free at boot, so I wrote `measure-startup.ts` to compare startup time with and without it.',
            'List endpoints are paginated (`limit`/`offset` with a total count), and responses are compressed.',
            "Auth routes get a stricter rate limit than the rest, and successful logins don't count against it.",
          ],
        },
        {
          id: 'what-id-fix',
          heading: "What I'd fix next",
          highlight: true,
          paragraphs: [
            'Reviewing my own code for this write-up, I found these. Each has a small, specific fix.',
          ],
          bullets: [
            '**Stock update outside the payment transaction.** `decrementStock` is called inside the transaction callback but is not passed `t`, so a later failure would not roll it back. Fix: thread the transaction through the repository.',
            "**Webhook check-then-act race.** Two concurrent deliveries can both read `PENDING`. Fix: `UPDATE … WHERE status = 'PENDING'` and only decrement stock if a row changed.",
            '**Silent zero-row stock update.** If the conditional update matches nothing, no error is raised. Fix: check the affected row count and fail the checkout.',
            '**Payments are a stub.** The provider sits behind an interface, so a real one can replace it without touching the services.',
            '**No automated tests yet.** First targets: order creation and the webhook path, against a real Postgres in Docker.',
          ],
        },
      ],
    },
  },
  {
    slug: 'api-scanner',
    title: 'API Scanner',
    summary:
      'Point it at an OpenAPI spec: it sends real requests, validates responses against the schema, flags slow endpoints and foreign-key design smells, and exports Postman or Insomnia collections.',
    description:
      'Case study: an OpenAPI-driven API tester in TypeScript that validates live responses with Ajv, flags slow endpoints and N+1-prone list designs, and exports Postman and Insomnia collections.',
    stack: ['TypeScript', 'Node.js', 'OpenAPI', 'Ajv', 'Docker'],
    githubUrl: 'https://github.com/einstein-john/api-scanner',
    path: '/projects/api-scanner/',
    caseStudy: {
      readingMinutes: 5,
      headline: 'API Scanner: testing an API from its own OpenAPI spec',
      intro:
        'A TypeScript tool, with a CLI and a small web UI, that reads an OpenAPI spec, calls every endpoint for real and reports where the running API disagrees with what the spec promises. A self-directed project.',
      facts: [
        { label: 'Type', value: 'Self-directed project' },
        { label: 'Role', value: 'Sole developer' },
        { label: 'Stack', value: 'TS · Node.js · Ajv · Docker' },
        { label: 'Code', value: 'api-scanner' },
      ],
      sections: [
        {
          id: 'context',
          heading: 'Context',
          paragraphs: [
            'A spec and the API behind it drift apart quietly: a field becomes nullable, a status code changes, an endpoint gets slow. I wanted one command that answers "does the API still do what the spec says?" before a client finds out.',
          ],
        },
        {
          id: 'how-it-works',
          heading: 'How it works',
          flow: [
            'load spec',
            'extract endpoints',
            'apply auth',
            'send request',
            'run checks',
            'report + export',
          ],
          after: [
            'Auth (bearer, API key or basic), the base URL, timeouts and stop-on-first-fail come from an `x-scanner` block in the spec or from CLI flags, so the same spec runs against local, staging or production.',
          ],
        },
        {
          id: 'checks',
          heading: 'What it checks on every response',
          bullets: [
            'Status code against the codes the spec declares.',
            'Response time against a threshold (2 seconds by default).',
            'Content type.',
            'The body against the response schema, using Ajv with every error collected, not just the first.',
            'Required fields present, and unexpected nulls.',
          ],
        },
        {
          id: 'data-model-smells',
          heading: 'Catching data-model smells',
          paragraphs: [
            'The part I enjoyed most: a foreign-key analyzer that reads response schemas for fields like `userId` or `category_id` that have no embedded related object. That shape forces clients into extra round-trips.',
            'On list endpoints it goes one step further. Two or more such fields on every item is flagged as a likely N+1 pattern, with a suggestion to embed related objects or offer an `?include=` expansion.',
          ],
        },
        {
          id: 'output',
          heading: 'Output',
          bullets: [
            'A terminal report, grouped by endpoint.',
            'Postman and Insomnia collections, so a failing call can be replayed by hand.',
            'A fix report that leaves out auth-only failures (401/403 against a declared 200), so the remaining list is the real work.',
          ],
        },
        {
          id: 'what-id-fix',
          heading: "What I'd fix next",
          highlight: true,
          bullets: [
            '**No automated tests yet.** The analyzers are pure functions, which makes them the easiest place to start.',
            '**Requests run one after another.** A small concurrency limit would make large specs much faster without hammering the target API.',
          ],
        },
      ],
    },
  },
  {
    slug: 'compressor-service',
    title: 'Compression service',
    summary:
      'One upload endpoint with a strategy per file type (PDF, image, video, Office). The result streams back, sizes and duration ride in headers, and temp files are removed on every path.',
    description:
      'Case study: a Node.js file compression service with one strategy per file type, content-based type detection, streamed responses, guaranteed temp-file cleanup and a safe passthrough fallback.',
    stack: ['TypeScript', 'Express', 'sharp', 'ffmpeg', 'Ghostscript', 'Docker'],
    githubUrl: 'https://github.com/einstein-john/Compression_service',
    path: '/projects/compressor-service/',
    caseStudy: {
      readingMinutes: 5,
      headline: 'Compression service: one endpoint, a strategy per file type, nothing left on disk',
      intro:
        'An Express service that takes any upload, picks a compression strategy from the file’s real content, and streams the smaller file back. A self-directed project.',
      facts: [
        { label: 'Type', value: 'Self-directed project' },
        { label: 'Role', value: 'Sole developer' },
        { label: 'Stack', value: 'TS · Express · sharp · ffmpeg' },
        { label: 'Code', value: 'Compression_service' },
      ],
      sections: [
        {
          id: 'context',
          heading: 'Context',
          paragraphs: [
            'File handling is where small services quietly fail: a full disk, a hung encoder, a half-written response. I built this to practise doing file I/O carefully in Node.js.',
          ],
        },
        {
          id: 'design',
          heading: 'Design',
          flow: [
            'upload (multer, 500 MB cap)',
            'detect type from bytes',
            'pick strategy',
            'compress',
            'stream back',
            'clean up',
          ],
          cards: [
            { title: 'Images', body: 'Converted to WebP with sharp.' },
            { title: 'PDF', body: 'Re-written with Ghostscript.' },
            {
              title: 'Video',
              body: 'H.264 with ffmpeg, `-crf 28` and `+faststart` for web playback.',
            },
            { title: 'Office files', body: 'Unzipped and re-zipped at maximum compression.' },
          ],
        },
        {
          id: 'reliability',
          heading: 'Reliability',
          bullets: [
            'The file type comes from its bytes, not its name, so a renamed file still gets the right strategy.',
            'At startup the service checks whether Ghostscript and ffmpeg are installed and logs which strategies are unavailable, instead of failing on the first upload.',
            'If a strategy throws, the service falls back to returning the original file, so a user never gets an error for something that only failed to shrink.',
            'The input and output temp files are deleted in `finally` blocks, on success and on failure.',
            'Upload filenames are sanitised before they touch the disk.',
          ],
        },
        {
          id: 'performance',
          heading: 'Performance',
          paragraphs: [
            'The result is streamed to the client with `stream.pipeline`, so a large video is never held in memory, and a broken connection tears the stream down cleanly.',
            '`X-Original-Size`, `X-Compressed-Size`, `X-Strategy` and `X-Duration-Ms` headers let a client show the saving and let me see slow strategies without extra logging.',
          ],
        },
        {
          id: 'what-id-fix',
          heading: "What I'd fix next",
          highlight: true,
          bullets: [
            '**Shell strings in the document strategy.** `unzip` and `zip` run through a shell with interpolated paths. Names are sanitised first, but `execFile` with an argument array removes the risk entirely.',
            '**No limit on parallel jobs.** Several large videos at once could exhaust CPU. A small job queue would cap that.',
            '**WebP at quality 100** can make some images bigger. The service should keep whichever file is smaller.',
            '**No automated tests yet.**',
          ],
        },
      ],
    },
  },
];

export function projectByPath(path: string): Project | undefined {
  return PROJECTS.find((project) => project.path === path);
}

/** Next project in the list, wrapping around, for the "next case study" link. */
export function nextProject(slug: string): Project {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  return PROJECTS[(index + 1) % PROJECTS.length];
}

/** JSON-LD ItemList of the case studies, pointing at the on-site pages. */
export function projectsItemListSchema() {
  return {
    '@type': 'ItemList',
    '@id': `${SITE.origin}/#case-studies`,
    name: 'Case studies',
    description: `Backend projects by ${PERSON.name}, written up as case studies.`,
    numberOfItems: PROJECTS.length,
    itemListElement: PROJECTS.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(project.path),
      name: project.title,
    })),
  };
}

/** TechArticle node for a case study page. */
export function caseStudySchema(project: Project) {
  const url = absoluteUrl(project.path);
  return {
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: project.caseStudy.headline,
    description: project.description,
    url,
    mainEntityOfPage: url,
    inLanguage: SITE.locale,
    author: { '@id': PERSON.id },
    publisher: { '@id': PERSON.id },
    keywords: project.stack.join(', '),
    timeRequired: `PT${project.caseStudy.readingMinutes}M`,
    isBasedOn: project.githubUrl,
  };
}
