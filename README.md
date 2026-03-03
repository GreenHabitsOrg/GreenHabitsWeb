# GreenHabits Web

The marketing and landing site for **GreenHabits** — an app that gamifies sustainable living by rewarding users for building and tracking eco-friendly habits.

## Features

- **Hero landing page** with feature highlights and community stats
- **Download page** with iOS/Android links and system requirements
- **FAQ page** with accordion-style answers across multiple topics
- **Contact form** with server-side validation and rate limiting
- **Privacy Policy** and **Terms of Service** pages
- Dark mode support via `next-themes`
- Security headers configured for all routes

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui + Radix UI |
| Icons | Lucide React |
| Forms | React Hook Form + Zod |
| Notifications | Sonner |

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home / landing page
│   ├── layout.tsx            # Root layout (Navbar + Footer)
│   ├── contact/page.tsx      # Contact page
│   ├── download/page.tsx     # App download page
│   ├── faq/page.tsx          # FAQ page
│   ├── privacy/page.tsx      # Privacy Policy
│   ├── terms/page.tsx        # Terms of Service
│   └── api/contact/route.ts  # Contact form API endpoint
├── components/
│   ├── layout/               # Navbar and Footer
│   ├── contact/              # Contact form component
│   └── ui/                   # shadcn/ui components
└── lib/
    ├── utils.ts              # Utility helpers
    └── validators/           # Zod validation schemas
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
npm run dev    # Start development server
npm run build  # Build for production
npm start      # Start production server
npm run lint   # Run ESLint
```

## API Routes

### `POST /api/contact`

Handles contact form submissions.

- Validates input server-side using Zod
- Rate limited to 5 requests per IP per minute (in-memory)
- Returns `200` on success or appropriate error codes on failure

**Request body:**

```json
{
  "name": "string (2–100 chars)",
  "email": "string (valid email)",
  "subject": "general | bug | feature | partnership | press | other",
  "message": "string (10–1000 chars)"
}
```

## Deployment

This is a standard Next.js app and can be deployed to any platform that supports Node.js. Vercel is the recommended option for zero-configuration deploys.

```bash
npm run build
npm start
```

No environment variables are required for current functionality.

## Security Notes

Security headers are configured in `next.config.ts`, including HSTS, CSP, `X-Frame-Options`, and `Permissions-Policy`.