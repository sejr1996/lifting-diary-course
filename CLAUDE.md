# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # start dev server on localhost:3000
npm run build    # production build
npm run lint     # ESLint (eslint-config-next/core-web-vitals + typescript)
```

No test runner is configured yet.

## Stack

- **Next.js 16** with the App Router (`src/app/`) — read `node_modules/next/dist/docs/` before writing any Next.js code
- **React 19**
- **Tailwind CSS 4** (via `@tailwindcss/postcss`) — v4 has breaking changes from v3; no `tailwind.config.*` file, configuration lives in CSS
- **TypeScript 5** (strict mode off by default; check `tsconfig.json`)

## Architecture

This is an early-stage project — only the default App Router scaffold exists:

- `src/app/layout.tsx` — root layout; sets Geist font CSS variables on `<html>`, body is a flex column filling the viewport
- `src/app/page.tsx` — home page (Server Component by default)
- `src/app/globals.css` — global styles entry point for Tailwind

All new routes go under `src/app/`. Prefer Server Components; add `"use client"` only when browser APIs or interactivity are required.
