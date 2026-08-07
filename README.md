# Coffee Tracker

Coffee Tracker is a small app for keeping tabs on your coffee habit. Log espresso
shots pulled at home, bag refills, and cafe visits, and it works out the rest:

- How much coffee is left in your current bag (based on shots pulled since the last refill).
- Shots pulled today and over the past week.
- What you've spent at cafes this week and this month.

It's built with [Next.js](https://nextjs.org) (App Router) and React, styled with
Tailwind CSS. Coffee events are persisted in Postgres via [Drizzle ORM](https://orm.drizzle.team).

## Prerequisites

- [Node.js](https://nodejs.org) — this project uses npm as its package manager and Node.js as its runtime
- A Postgres database. The app is written against [Neon](neon.tech), but can connect to any
Postgres instance.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file from the example and fill in your database connection string:

   ```bash
   cp .env.example .env
   ```

   Set `DATABASE_URL` in `.env` to your Postgres connection string, for example:

   ```
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   ```

## Database migrations

Migrations live in the [`drizzle/`](drizzle/) directory and are managed with
[Drizzle Kit](https://orm.drizzle.team/docs/kit-overview). The schema is defined in
[`app/api/_lib/drizzle/schema.ts`](app/api/_lib/drizzle/schema.ts).

Apply the existing migrations to your database:

```bash
npx drizzle-kit migrate
```

After changing the schema, generate a new migration and apply it:

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

## Running the app

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production build

Build and start the app:

```bash
npm run build
npm run start
```

A [`Dockerfile`](Dockerfile) is also provided for a standalone production build.

## Other scripts

- `npm run lint` — run ESLint.


## Project status

This is a prototype, almost entirelly written by [Claude Code](https://claude.ai). Original design by
Claude Design. For now, it doesn't support multiple users and expects you have your own instance of
Postgres, or a Neon account.
