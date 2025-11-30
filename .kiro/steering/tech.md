# Tech Stack

## Framework & Core Libraries

- **TanStack Start** - Full-stack React framework (primary framework)
- **React 19** - UI library
- **TypeScript 5.7** - Type-safe development
- **Vite 7** - Build tool and dev server
- **TanStack Router** - File-based routing with SSR support

## Styling

- **Tailwind CSS 4** - Utility-first CSS framework
- Design requirements: modern, bold fonts with gradients, hover effects, shadows

## Development Tools

- **Biome** - Linting and formatting (replaces ESLint/Prettier)
- **Vitest** - Testing framework
- **Wrangler** - Cloudflare deployment
- **TanStack DevTools** - Router and React debugging

## Path Aliases

Use `@/*` for imports from `src/`:
```typescript
import { Component } from '@/components/Component'
```

## Common Commands

```bash
# Development
pnpm dev              # Start dev server on port 3000

# Build & Deploy
pnpm build            # Production build
pnpm serve            # Preview production build
pnpm deploy           # Deploy to Cloudflare

# Code Quality
pnpm check            # Run Biome checks (lint + format)
pnpm lint             # Lint only
pnpm format           # Format only
pnpm test             # Run tests once (not watch mode)
```

## TypeScript Configuration

- Strict mode enabled
- Module resolution: bundler
- No unused locals/parameters
- Path aliases configured via `tsconfig.json`

## Deployment Target

Cloudflare Workers/Pages (configured via `wrangler.jsonc`)
