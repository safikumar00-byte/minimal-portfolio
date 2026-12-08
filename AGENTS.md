# Project instructions

## Repository layout

* This is a multi-app portfolio repository. Treat `my-app/` and `p-1/` as separate Next.js projects; do not install or run packages from the repository root.
* `my-app/` is the fuller portfolio implementation. It contains App Router pages, case studies, brand and graphic-design galleries, and shared UI in `app/`, `components/`, `hooks/`, and `lib/`.
* `p-1/` is a smaller portfolio variant. It contains the main landing experience under `app/` and `components/portfolio/`.
* Make changes only in the app named by the request. Keep route, component, and asset changes inside that app unless the task explicitly requires repository-level work.
* Preserve unrelated uncommitted changes. In particular, do not reset or overwrite existing edits in `p-1/`.

## Working in a Next.js app

* Run commands from the target app directory:
  * `cd my-app && npm run dev`
  * `cd p-1 && npm run dev`
* Available validation scripts are `npm run lint` and `npm run build`. There is no configured test runner in either app.
* Use the Next.js App Router under `app/`. Add routes as `app/<route>/page.tsx` and define page-level metadata in server layouts/pages where appropriate.
* Both apps use strict TypeScript, React 19, Next.js 16, Tailwind CSS 4, and the `@/*` import alias resolved from the app root.
* Use existing patterns before introducing a new abstraction:
  * Data catalogs and static configuration belong in `lib/`.
  * Reusable UI belongs in `components/`; app-specific grouping may use subdirectories such as `components/portfolio/` or `components/case-study/`.
  * Reusable state and browser APIs belong in `hooks/`.
* Keep components focused and preserve existing naming and export style. Use `"use client"` only for components that need React state or browser APIs.
* `next/font/google` is configured in each app's `app/layout.tsx`; preserve the existing font variables rather than loading duplicate fonts.
* Prefer the existing CSS and Tailwind conventions in the target app. Most application styling is in `app/globals.css` and component-local CSS files.

## Assets and content

* Public static assets belong under `public/` in the target app. Reference them with root-relative paths such as `/images/example.jpg`.
* Do not commit or modify generated dependency/build output such as `node_modules/`, `.next/`, `*.tsbuildinfo`, or package-manager logs.
* For `my-app/`, keep brand, model, Figma, and project assets with their existing directories and manifests. Update the relevant manifest or source documentation when an asset or route catalog changes.
* For `p-1/`, avoid editing files under `public/html-categories/` except when the task specifically targets that embedded HTML content.
* Preserve licensing and attribution files, especially component licenses under `components/ui/`.

## Next.js version compatibility

* These apps use Next.js 16.4.6, whose APIs and conventions may differ from older Next.js versions.
* Before changing framework behavior, routing, caching, server actions, or metadata, read the relevant guide under `node_modules/next/dist/docs/` in the target app.
* Heed Next.js deprecation warnings and existing generated `AGENTS.md` guidance.

## Validation

* Before finishing a source change, run the smallest relevant check:
  1. `npm run lint` for TypeScript, React, and Next.js lint rules.
  2. `npm run build` when routing, layout, metadata, or framework integration changes.
* For visual work, start `npm run dev` and verify the affected route at desktop and mobile widths.
* Report the exact commands and any existing or newly introduced failures. Do not claim a build or lint result unless it was run successfully.

