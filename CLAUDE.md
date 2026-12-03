# Prajwal Thapa — Portfolio · Project instructions

Personal portfolio plus a private CMS ("Portfolio Studio") for **Prajwal Thapa**, Product Designer | Graphic & Motion Designer, Nepal (Asia/Kathmandu).

## Read before working
| File | Purpose |
|---|---|
| `docs/PROJECT_BRIEF.md` | Full requirements. The scope source of truth. |
| `docs/DESIGN_SYSTEM.md` | Tokens, type, grid, components, motion, accessibility. |
| `docs/REFERENCE_ANALYSIS.md` | What was actually verified on the two reference sites. |
| `docs/IMPLEMENTATION_PLAN.md` | Architecture and phases 0–9, with exit criteria. |
| `docs/PROGRESS.md` | Done / in progress / blocked. Update after every milestone. |
| `docs/DECISIONS.md` | Decision log. Append; never rewrite history. |
| `docs/CONTENT_GUIDE.md` | How portfolio content is edited and published. |

## Current gate
Phases 0–3 are done (30 Nov 2026): homepage plus `/work`, `/work/[slug]` case studies, `/about`, `/playground`, `/contact` and the 404, all built, tested and screenshotted. **Waiting for Prajwal's review of the new pages and his answers in `docs/PROGRESS.md` → "Needed from Prajwal".**
Next is Phase 4 (content architecture clean-up), then Phase 5 (Supabase). Do not start Portfolio Studio (Phase 6) before Phase 5.

## Working setup
- The app lives in this folder. Claude develops in its cloud workspace and copies source here at checkpoints (no `node_modules`, no `.next`). No git yet (D-031).
- Visual checks: `npm run build && npm start`, then `npm run screenshots` (all pages; `PAGES="/,/work"` to limit) and `npm run test:e2e` (set `CHROME_PATH` if Chrome isn't at `/usr/bin/google-chrome`). For drafts: build with `CONTENT_PREVIEW=true` and run `PREVIEW=1 npm run test:e2e`. Curated screenshots go in `docs/screenshots/<date>/`.
- Figma mirror: file "Social-Media-Posts" (`qmiLJfconZc9WSsmtV5DyC`), page "↳ References", section "Portfolio Website — Homepage (Prajwal Thapa)" (node `1165:112`). Local components, `Portfolio` colour variables and `Portfolio/*` text styles live there.
- Next.js 16 rules that bite: `cacheComponents` is on, so `new Date()`/`Date.now()` can't run during prerender (read time in the browser, see `local-time.tsx`); `generateStaticParams` must return at least one param; previous routes stay mounted but hidden after client navigation (tests use `h1:visible`). Read `node_modules/next/dist/docs/` before using unfamiliar APIs (see `AGENTS.md`). Run `npx next typegen` after adding routes so `PageProps<'/route'>` types exist.

## Non-negotiables
**Content**
- The CV (`Prajwal/My Resume.pdf`, received and checked 29 Nov 2026) is the authority for personal facts. `docs/PROJECT_BRIEF.md` §3–8 has been verified against it.
- The CV contains Prajwal's phone number. Don't show the number on site pages. Prajwal approved the CV download with the number in it (D-029).
- Company name is written "anka Ek" (D-028).
- Location is "Nepal". Don't name a city unless Prajwal provides one.
- Never invent experience, metrics, results, clients, testimonials, awards, hobbies or motivations.
- Placeholder content is labelled `PLACEHOLDER`, is unpublished by default, and never appears on the public site.
- Preserve original employment dates, including overlaps.
- Do not expose the personal phone number.

**Design**
- Asher Vale (~75%) sets the visual language. Dipendra Shrestha (~25%) informs storytelling, numbered sections, journey, case-study structure and interactions. On conflict, Asher Vale wins.
- Never copy either reference's images, illustrations, branding or text.
- No invented trademark symbols. No generic SaaS look: no gradients, heavy shadows, rounded-card grids.

**Code**
- Strict TypeScript. Public components (`src/components/public`) and admin components (`src/components/admin`) stay separate; shared primitives live in `src/components/ui`.
- No editable copy hardcoded in components. All content comes through `src/lib/content`.
- Respect `prefers-reduced-motion`. Accessible interactions (keyboard, focus, ARIA). Error and loading states everywhere.
- Avoid unnecessary dependencies. GSAP only with written justification in `DECISIONS.md`.

**Security**
- Server-side authorization on every admin route, server action and API endpoint. RLS on every table.
- The Supabase secret (service-role) key is server-only (`import 'server-only'`). Never `NEXT_PUBLIC_`.
- Public sign-up disabled. No secrets in git. Don't weaken security controls for convenience.

**Process**
- Inspect before modifying. Don't overwrite working features.
- Files in the parent folder (`Prajwal/`, outside `portfolio/`) are Prajwal's original assets: read-only, never delete or move.
- Never deploy or publish without explicit approval.
- Never claim a test, build or visual check passed without running it.
- At each milestone: run checks, update `PROGRESS.md` and `DECISIONS.md`, and create a git checkpoint once git is configured.
- Ask only when a missing decision blocks the work. Explain architectural changes before irreversible steps.

## Stack (versions checked 29 Nov 2026)
Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 (CSS-first `@theme` + CSS variables) · Motion (`motion/react`) · Lucide React · Supabase Postgres/Auth/Storage via `@supabase/ssr` · Zod 4 · React Hook Form · Playwright · Vercel.

## Commands
`npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run typecheck` · `npm run screenshots` · `npm run test:e2e` (the last two need the site running on :3000)

## Code map
- Content: `src/content/seed.ts` (data) → `src/lib/content/schema.ts` (Zod) → `src/lib/content/repository.ts` (the only read path for pages; preview mode, case-study lookup, prev/next).
- Pages: `src/app/(site)/` (shared layout → `components/public/site-chrome.tsx`): `page.tsx` (homepage, sections in content order), `work/`, `work/[slug]/`, `about/`, `playground/`, `contact/` (+ `actions.ts` server action). Root `src/app/not-found.tsx`, `sitemap.ts`, `robots.ts`.
- Components: `src/components/public/*` (site), `src/components/case-study/*` (blocks, hero, contents bar, lightbox, prev/next), `src/components/ui/*` (shared), `src/components/admin/*` (Studio, Phase 6).
- Contact pipeline: `src/lib/contact/` (shared Zod schema, rate limit, Resend delivery).

## Where things live
- `Prajwal/` — source assets (videos, brochures, SVGs). Read-only.
- `Prajwal/portfolio/` — the application and its docs (this folder).

## Phase 5 notes (Studio)
- Content is read through `src/lib/content/repository.ts` (async, cached, tag `content`). `CONTENT_SOURCE=supabase` uses the database; never fall back to the seed on errors.
- Studio lives in `src/app/studio`; every page and action calls `requireAdmin()`. No service-role key in the website. Setup: `docs/STUDIO_SETUP.md`.
- Hero animation is CSS-only on purpose (it must never be hidden waiting for JS).
