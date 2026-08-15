# Constraint-Aware Agent Pipeline

An agentic assistant that turns a user request into a grounded, personalized response through a three-stage research → planning → implementation workflow. The GTA:World roleplay domain supplies a concrete constraint set: character history, server commands, rules, and fictional brand conventions.

The interesting part is not the chat UI; it is the orchestration, fallback behavior, validation, and secret boundary around the model call.

## Pipeline

```mermaid
flowchart LR
  Q[User request] --> R[Research agent]
  R --> P[Planning agent]
  P --> I[Implementation agent]
  C[Character context] --> P
  D[Commands, rules, brands] --> I
  I --> V[Rule and output validation]
  V --> O[Response]
  O --> H[Optional history summary]
```

## What it demonstrates

- Explicit hand-offs between specialized agent stages
- Context injection at the stage where it is needed
- Retry and fallback behavior for partial model failures
- Rule, output, brand, and character validation utilities
- Optional summarization back into persistent character history
- Unit, integration, UI, and property-based tests
- A server-only Gemini integration so provider credentials never enter the browser bundle

## Security boundary

The browser calls a TanStack server function. Only that server function imports the Gemini SDK and reads `GEMINI_API_KEY`. Configure the Cloudflare secret with:

```bash
pnpm wrangler secret put GEMINI_API_KEY
```

Do not use `VITE_GEMINI_API_KEY`: Vite-prefixed values are compiled into client assets.

## Run and verify

Requires Node.js 22 and pnpm.

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```

For local model calls, provide `GEMINI_API_KEY` in the server environment. Tests use an injected transport and do not need live model access. CI runs the full Vitest suite and production build for every pull request.

## Engineering decisions

- **Visible stages:** intermediate research and planning results make orchestration testable.
- **Degraded operation:** research can fall back to generic guidance and planning can pass research through; implementation fails loudly when a usable answer cannot be produced.
- **Dependency injection:** model transport is replaceable, keeping tests deterministic and separating orchestration from the provider.
- **Property-based evaluation:** generated inputs probe stage order, context flow, storage, validation, and UI invariants.

## Tech

TypeScript, React 19, TanStack Start/Router, Google Gemini, Cloudflare Workers, Vitest, Testing Library, and fast-check.

## Build process

AI coding tools accelerated implementation and test generation. Domain framing, pipeline design, validation strategy, acceptance criteria, security review, and final code ownership remain human-led.
