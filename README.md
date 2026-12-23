# E-commerce Admin Dashboard

[![CI](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdElRahman-7/E-commerce/actions/workflows/ci.yml)


A full-stack administration dashboard for managing the core operations of an online store. Built with Next.js, React, and TypeScript, with a feature-oriented source layout.

## Project overview

The repository contains a Next.js application organized into feature modules, shared UI and utilities, application state, middleware, and server actions. The dependency stack includes Material UI, Redux Toolkit, MongoDB/Mongoose, charting, and data-grid packages.

## Technology

- **Framework:** Next.js 16, React 19, TypeScript
- **UI:** Material UI, Emotion, Lucide icons
- **State:** Redux Toolkit, React Redux
- **Data:** MongoDB, Mongoose
- **Visualization:** Recharts, MUI X Charts and Data Grid
- **Quality:** ESLint

## Source layout

```
src/
├── actions/      # Server actions
├── features/     # Feature-oriented application modules
├── lib/          # Shared libraries and helpers
├── middleware/   # Request middleware
├── shared/       # Reusable components and utilities
└── store/        # Redux store and state setup
app/              # Next.js routes and layouts
public/           # Static assets
```

## Getting started

### Requirements

- Node.js (a current LTS release is recommended)
- npm
- MongoDB connection details for features that require database access

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Configuration

Keep credentials and connection strings out of source control. Configure required environment variables in a local `.env.local` file. Never commit real credentials.

## Project links

- [Source code](https://github.com/AbdElRahman-7/E-commerce)
- [Issues and feature requests](https://github.com/AbdElRahman-7/E-commerce/issues)

## Contributing

Issues and pull requests are welcome. For substantial changes, open an issue first to discuss the proposed approach. Run `npm run lint` and `npm run build` before submitting a pull request.

## License

No license file is currently included. Please contact the repository owner before reusing this project’s code.
