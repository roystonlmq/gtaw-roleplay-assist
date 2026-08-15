# Deployment

RP Assist is a TanStack Start application deployed as a Cloudflare Worker. Gemini calls execute in a server function; the provider secret must never be configured as a Vite client variable.

## Prerequisites

- Node.js 22 and pnpm
- A Cloudflare account
- A Google Gemini API key

## Local development

Provide `GEMINI_API_KEY` to the server process, install dependencies, and start the app:

```bash
pnpm install
GEMINI_API_KEY="your-key" pnpm dev
```

Do not prefix the key with `VITE_`; those values are compiled into browser assets.

## Cloudflare

Authenticate Wrangler, store the key as an encrypted Worker secret, and deploy:

```bash
pnpm wrangler login
pnpm wrangler secret put GEMINI_API_KEY
pnpm build
pnpm deploy
```

Optionally set `GEMINI_MODEL` as a server-side environment variable to override the default model. After deployment, submit a sample request and inspect Worker logs to confirm that the research, planning, and implementation stages complete.

## Pre-deployment checks

```bash
pnpm test
pnpm build
```

Confirm that generated client assets do not contain a credential or the Gemini SDK implementation. Rotate the key immediately if it has ever been committed or shipped in a `VITE_` variable.
