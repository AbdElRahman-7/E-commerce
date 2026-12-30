# E-commerce Storefront and Admin Dashboard

[![CI](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml)

A clothing storefront and an admin dashboard built with Next.js, React, TypeScript, and Material UI. Visitors can browse, search, and filter products, and keep a cart and wishlist. The dashboard has sample screens for orders, products, inventory, calendar, inbox, team, and account settings.

## Requirements

- Node.js 22.18 or newer
- npm
- A strong `SESSION_SECRET` and a `MONGODB_URI` in the environment before using accounts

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
| `npm test` | Run the unit tests with the Node.js test runner |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Project structure

- `app/`: App Router routes and route-group layouts
- `proxy.ts`: request redirects for protected dashboard and authenticated pages
- `src/actions/`: server actions for account flows
- `src/features/`: dashboard and authentication feature modules
- `src/shared/`: shared layouts, components, and constants
- `src/store/`: cart and wishlist state, saved in the browser
- `src/server/`: database models, queries, and validation
- `src/lib/`: session and database utilities

## Accounts and roles

New accounts are customers. To make an account an admin, open the `users` collection in MongoDB and change its `role` from `customer` to `admin`, then sign in again. Admins can open the dashboard and manage products under **Product Stock**. An empty shop can be filled there with **Add sample products**.

## Tests

`npm test` runs the unit tests. The database tests also run when `TEST_MONGODB_URI` points to a disposable MongoDB server; CI provides one. They delete the `ecommerce_test` database.

## Current scope

Products and accounts are stored in MongoDB. If the database cannot be reached, the store shows sample products. Other dashboard screens still use sample data, and checkout does not place an order yet. Before using this for real customers, add rate limiting, email verification, and account recovery.

## Project links

- [Source code](https://github.com/AbdElRahman-7/E-commerce)
- [Issues](https://github.com/AbdElRahman-7/E-commerce/issues)
