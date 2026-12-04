# Development of the product has been stopped.

# GreenHabits Web

The primary marketing, landing, and dashboard platform for **GreenHabits** — an application that gamifies sustainable living by rewarding individuals and businesses for building eco-friendly habits.

## Features

- **Dynamic Landing Page**: Showcases core functionalities and a dynamic visual screenshot gallery.
- **Glassmorphic UI**: High-end theme powered by Tailwind CSS v4 and `next-themes` (Dark/Light modes).
- **Authentication**: Complete Firebase Authentication integration with token verification middleware.
- **Workplace Dashboard**: A dedicated dashboard area for businesses to track ESG scores, Scope 1-3 emissions, and employee habit contributions.
- **Secure Runtime Config**: A bespoke architecture strategy to securely pass Firebase environment variables via runtime memory injection. This ensures no API keys are baked into static Next.js Javascript files at build-time.
- **Comprehensive Testing**: Full Jest unit-test suite with strictly typed mocks and a 100% clean ESLint profile.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Backend | Firebase (Auth, Firestore) |
| Styling | Vanilla CSS modules + Tailwind CSS v4 |
| UI Components | shadcn/ui + Radix UI |
| Icons | Lucide React |
| Validation | React Hook Form + Zod |
| Testing | Jest Configured |

## Project Structure

```text
├── public/                 # Static assets, branding, and gallery screenshots
├── src/
│   ├── app/                # Next.js App Router (Pages, Layouts, API routes)
│   │   ├── api/            # Server components and Next.js endpoints
│   │   └── dashboard/      # Secure dashboard paths requiring Auth
│   ├── components/         # Reusable React components (UI, Layouts, Features)
│   ├── lib/
│   │   ├── context/        # React Context Providers
│   │   ├── services/       # Firebase data abstraction & business logic
│   │   └── utils/          # Helpers (e.g., date-helpers, token validators)
│   └── tests/              # Jest `.test.ts` suites decoupled from src code
├── .env                    # Environment variables (Ignored by Git)
├── firestore.rules         # Strict Security rules for DB instances
└── jest.config.ts          # Jest execution configuration
```

## Getting Started

### 1. Prerequisites
- Node.js 18+
- npm

### 2. Configuration & Setup
Unlike typical Next.js apps, this platform fetches its environment variables at *runtime* rather than baking them in. You must configure your local environment correctly:

1. Duplicate `.env.example` to `.env`
2. Fill your `.env` file with your Firebase configuration.
   **Crucial Note**: Do *not* prefix these with `NEXT_PUBLIC_`. Just use `FIREBASE_API_KEY`, etc.
3. The server layout component will securely inject these variables directly into the browser's memory footprint when the page initializes.

### 3. Installation

```bash
npm install
```

### 4. Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
npm run dev    # Start development server
npm run build  # Build highly-optimized production assets
npm start      # Start production server using built assets
npm run lint   # Execute ESLint validations
npm run test   # Run Jest automated test suites
```

## Deployment

Deploy securely to any platform backing Node.js, such as Vercel. Because the environment variables are processed fully at runtime, you can comfortably set up CI/CD pipelines without exposing keys dynamically.

## Security Practices

- **Strict Headers**: Configured in `next.config.ts`, encapsulating HSTS, advanced CSP, and Permission sets.
- **Token Checks**: Advanced Firebase-custom API route validation to securely authenticate fetch requests.
- **Firestore Constraints**: Extremely locked-down `firestore.rules` preventing unauthorized clients from reading configuration logic or modifying audit logs.

All software provided by this organization is distributed under the **GNU General Public License v3.0 (GPLv3)**, unless stated otherwise. Please check each repository's LICENSE file for full terms and details.