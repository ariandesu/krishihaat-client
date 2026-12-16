# KrishiHaat

Pre-order mangoes, rice, honey and more from verified farmer groups across Bangladesh, before the harvest is picked.

This is the website. The API is in a separate repository, `krishihaat-server`.

> Every page is built and tested in a browser. Not connected to live services or deployed yet.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui on Base UI, Motion, NumberFlow, Recharts, Sonner, next-themes, BetterAuth.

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

## Photos

The photos are openly licensed. Authors, licences and sources are listed in [`src/lib/photo-credits.json`](src/lib/photo-credits.json).
