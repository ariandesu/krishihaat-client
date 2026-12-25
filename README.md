# KrishiHaat

Pre-order mangoes, rice, honey and more from verified farmer groups across Bangladesh, before the harvest is picked.

This is the website. The API is in a separate repository, `krishihaat-server`.

> Live. Payments run in test mode, so no real money moves.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui on Base UI, Motion, NumberFlow, Recharts, Sonner, next-themes, BetterAuth.

- Website: <https://krishihaat-client.vercel.app>
- API: <https://krishihaat-server.vercel.app/api/health>
- Code: [website](https://github.com/ariandesu/krishihaat-client), [API](https://github.com/ariandesu/krishihaat-server)

| Demo account | Email | Password |
| --- | --- | --- |
| Admin | `admin@krishihaat.example` | `Tadxk-amhJ-4684` |
| Operator (verified) | `operator@krishihaat.example` | `Nhukw-uycQ-6666` |
| Buyer | `buyer@krishihaat.example` | `Qrypp-guwU-3874` |

Packages (`package.json`): `@base-ui/react`, `@hookform/resolvers`, `@number-flow/react`, `@stripe/react-stripe-js`, `@stripe/stripe-js`, `better-auth`, `class-variance-authority`, `cmdk`, `cn`, `lucide-react`, `motion`, `next`, `next-themes`, `react`, `react-dom`, `react-hook-form`, `recharts`, `server-only`, `shadcn`, `sonner`, `swr`, `tw-animate-css`, `zod`. Dev packages: `@playwright/test`, `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss`, `typescript`, `vitest`.

## Features

- Home page with harvest search, the next harvests board, the latest open batches, how it works, a season calendar and a farmer story
- Batches page with search, category, district and harvest month filters, sorting and pagination
- Batch detail pages with price, kilos left, farm and operator details, and a pre-order form with a live total
- Checkout with SSLCommerz, with Stripe as the fallback: when SSLCommerz is not set up or does not answer, Stripe is selected automatically; payment success, fail and cancel pages
- Email and Google sign-in when Google is configured, with buyer, operator and admin dashboards
- Buyer orders, payments and profile pages
- Operator batches: create, edit and delete batches, move them through dispatched and delivered, cancel them, see orders with delivery district and address, and view statistics
- Admin pages: verify operators, manage crops, list batches and payments, and revenue by category chart
- Photo upload through ImgBB when configured, with a photo link option
- AI features, each powered by the API:
  - Harvest assistant: a buyer can ask in plain words what they need and it suggests real open batches that match
  - Crop tips: storage advice and recipe ideas for the crop on a batch page
  - Batch description writer: an operator can draft a batch description from the crop, district and keywords
- Light and dark themes, loading skeletons, error and empty states, and mobile layouts

## Run it

Needs Node.js 22 or newer, and the API running on port 5000.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

## Structure

```
src/
  app/                 routes
  components/ui/       shadcn/ui on Base UI
  components/layout/   header, footer, menus
  components/motion/   text and number animation
  components/shared/   logo, contours, date tab, status badge
  lib/                 types, formatting, constants
  styles/krishihaat.css  the approved design: tokens and components, light and dark
```

## Tests

Unit tests live beside the code they cover (`src/lib/*.test.ts`) and browser tests in `e2e/` drive the real site in Edge:

```bash
npm test
npm run test:e2e
```

The browser tests reuse the `npm run dev` and API (`npm run dev:memory`) servers already running on ports 3000 and 5000, so start those first. They use the seeded demo accounts and create unique data of their own, so they can be run repeatedly.

## Photos

The photos are openly licensed. Authors, licences and sources are listed in [`src/lib/photo-credits.json`](src/lib/photo-credits.json).
