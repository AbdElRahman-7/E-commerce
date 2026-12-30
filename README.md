# E-commerce Store and Admin Dashboard

[![CI](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml)

A clothing store with an admin dashboard for managing its products and orders. Customers browse, filter, and place orders with cash on delivery. Admins control the catalog and follow each order. Products, orders, and accounts are stored in MongoDB.

**[Live demo](https://e-commerce-mocha-six-92.vercel.app)**

![Store products page with search and category filters](docs/screenshots/products.png)

| Product page | Cart |
| --- | --- |
| ![Product page with color and size options](docs/screenshots/product.png) | ![Cart with order summary](docs/screenshots/cart.png) |

![Product Stock page in the admin dashboard](docs/screenshots/product-stock.png)

![Order List page with customer details and order status](docs/screenshots/orders.png)

## Features

**Store**
- Search products and filter them by category
- Choose a size and color, with each combination kept as its own cart line
- Cart and wishlist saved in the browser
- Checkout with cash on delivery, with or without an account

**Admin**
- Add, edit, delete, and search products
- View orders, filter them by date and status, and update their status
- Dashboard limited to admin accounts

**Accounts**
- Registration and login with hashed passwords and signed, HTTP-only session cookies
- Customer and admin roles

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js (App Router, Server Actions), React, TypeScript |
| Interface | Material UI, MUI X |
| State | Redux Toolkit |
| Data | MongoDB, Mongoose |
| Authentication | jose (JWT), bcrypt |
| Quality | Node.js test runner, ESLint, GitHub Actions |
| Hosting | Vercel, MongoDB Atlas |

## Design decisions

- **The server sets the price.** Checkout ignores prices from the browser. If a price has changed, the customer sees the new total before ordering.
- **The last item cannot be sold twice.** Checking and reducing the stock is one database operation. Cancelling an order returns its items to stock.
- **Repeating a checkout request does not create a second order.** Each checkout has its own ID with a unique index.
- **The role is checked in the database before every product or order change.** The session cookie alone is not enough, so removing admin access takes effect immediately.
- **The store stays up without its database.** If MongoDB cannot be reached, visitors see sample products. The dashboard shows an error instead, because stale stock data would mislead an admin.
- **Failed logins return one message.** The response does not reveal which email addresses are registered.
- **Database code is tested against a real MongoDB server** in CI, not a mock.

## Run locally

Requires Node.js 22.18 or newer and a MongoDB database.

```bash
git clone https://github.com/AbdElRahman-7/E-commerce.git
cd E-commerce
npm ci
cp .env.example .env.local
npm run dev
```

In Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`. Fill in `.env.local`, then open [http://localhost:3000](http://localhost:3000).

| Variable | Required | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | For accounts | Signs session cookies |
| `MONGODB_URI` | For accounts and saved products | MongoDB connection string |
| `MONGODB_DB` | No | Database name, `ecommerce` by default |

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Never commit `.env.local` or production credentials.

### Create an admin

1. Register an account on the site.
2. In the MongoDB `users` collection, change its `role` from `customer` to `admin`.
3. Sign out and sign in again.
4. Open **Product Stock**. In an empty store, select **Add sample products**.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the code with ESLint |
| `npm test` | Run the tests |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

The database tests run only when `TEST_MONGODB_URI` is set. They delete the `ecommerce_test` database, so point it at a disposable server.

## Project structure

```text
app/            Routes and layouts
proxy.ts        Redirects for protected and signed-in pages
src/
  actions/      Server actions for accounts, products, and orders
  features/     Store, dashboard, and authentication modules
  server/       Database models, queries, and validation
  store/        Cart and wishlist state
  shared/       Shared components, theme, and types
  lib/          Session, database, and admin helpers
tests/          Unit and database tests
```

## Roadmap

The project is in active development. These parts are not finished yet:

- [ ] Send order confirmation emails and show customers their past orders
- [ ] Add online payment
- [ ] Limit repeated login attempts and orders
- [ ] Make the sidebar filters (size, color, and price) work
- [ ] Replace sample data in the remaining dashboard screens
- [ ] Add email verification and password recovery
