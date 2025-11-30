# Project Structure

## Root Directory

```
roleplay-assist/
├── src/                    # Application source code
├── public/                 # Static assets
├── .kiro/                  # Kiro AI assistant configuration
├── node_modules/           # Dependencies (pnpm)
└── [config files]          # Build and tooling configs
```

## Source Organization

```
src/
├── components/             # Reusable React components
│   └── Header.tsx
├── routes/                 # File-based routing (TanStack Router)
│   ├── __root.tsx         # Root layout
│   ├── index.tsx          # Home page
│   └── demo/              # Demo routes
├── data/                   # Static data and constants
├── router.tsx             # Router configuration
├── styles.css             # Global styles
└── logo.svg               # Assets
```

## Routing Convention

- Uses TanStack Router file-based routing
- `__root.tsx` - Root layout wrapper
- `index.tsx` - Route index pages
- Nested folders create nested routes
- Auto-generates `routeTree.gen.ts` (do not edit manually)

## Configuration Files

- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite and plugin setup
- `biome.json` - Linting and formatting rules
- `wrangler.jsonc` - Cloudflare deployment config

## Context Documents

GTA:W reference files in root:
- `gta-w_cmds_list.md` - Server commands
- `gta-w_server_rules.md` - Server rules
- `gta-w_car_brands.md` - Brand name mappings
- `rp-assist.md` - Product specification

## Component Patterns

- Use TypeScript for all components
- Prefer functional components with hooks
- Import paths use `@/*` alias for src files
- Components should be in `src/components/`
- Route components in `src/routes/`

## Data Management

- Static data in `src/data/`
- Character data should persist across browser reloads (localStorage/session)
- Chat history should auto-scroll and be well-formatted
