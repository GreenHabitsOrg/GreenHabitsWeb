Security Issues (1 found)
MEDIUM: CSP allows unsafe-eval and unsafe-inline for scripts
File: next.config.ts:31
Issue: The Content-Security-Policy includes 'unsafe-eval' and 'unsafe-inline' in script-src, which weakens XSS protections significantly. While Next.js in development requires these, production CSP should use nonce-based approaches.
Impact: Reduces the effectiveness of CSP against XSS attacks. An attacker who finds an injection point could execute inline scripts.
Note: This is acceptable for an initial launch since Next.js and React framework features (like inline hydration scripts) may require these. Consider switching to nonce-based CSP as the app matures.

High Priority (1 found)
HIGH: In-memory rate limiting does not persist across serverless instances
File: src/app/api/contact/route.ts:4
Issue: The rateLimitMap is an in-memory Map. In a serverless/edge deployment (e.g., Vercel), each function invocation may run in a different instance, meaning the rate limit state is not shared. An attacker could bypass rate limiting by hitting different instances.
Impact: Rate limiting is ineffective in multi-instance deployments. Works correctly in single-instance/long-lived server setups.
Note: For a showcase site this is acceptable. For production hardening, consider using an external store (Redis, Upstash) or Vercel's built-in rate limiting.

Medium Priority (1 found)
MEDIUM: Contact page uses hardcoded zinc colors instead of theme variables
File: src/app/contact/page.tsx:5,8,11,17,22-23,37-38
Issue: The contact page uses hardcoded Tailwind colors (bg-zinc-50, text-zinc-900, border-zinc-200, text-emerald-600, etc.) instead of the CSS custom property-based theme classes (bg-background, text-foreground, border-border, text-primary) used in the rest of the site. This means the contact page will not respond to the green theme set in globals.css.
Impact: Visual inconsistency -- the contact page will look like the default zinc/neutral theme while other pages use the green theme.