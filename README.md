# E-commerce Admin Dashboard

[![CI](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml)

A responsive store administration dashboard built with Next.js, React, TypeScript, and Material UI. It includes sample screens for orders, products, inventory, calendar, inbox, team, and account settings.

## Requirements

- Node.js 22 or newer
- npm
- A strong `SESSION_SECRET` in the environment before using login

## Run locally

```bash
npm ci
cp .env.example .env.local
npm run dev
```

In Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`. Generate a session key with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put the generated value in `.env.local` as `SESSION_SECRET`. Never commit `.env.local` or production credentials. Set `SESSION_SECRET` in the hosting provider's environment settings before enabling login in production.

Open [http://localhost:3000](http://localhost:3000). The dashboard is served at `/dashboard`; unauthenticated requests are redirected to `/login`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Project structure

- `app/` ? App Router routes and route-group layouts
- `proxy.ts` ? request redirects for protected dashboard and authenticated pages
- `src/actions/` ? server actions for account flows
- `src/features/` ? dashboard and authentication feature modules
- `src/shared/` ? shared layouts, components, and constants
- `src/lib/` ? session and database utilities

## Current scope

Dashboard content uses sample data. Authentication currently checks a demo user in a server action; account registration is not connected to persistent user storage. Do not use this demo authentication flow for real customer accounts without adding a user store, rate limiting, and account recovery.

## Project links

- [Source code](https://github.com/AbdElRahman-7/E-commerce)
- [Issues](https://github.com/AbdElRahman-7/E-commerce/issues)
