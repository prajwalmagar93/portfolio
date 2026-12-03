# Prajwal Thapa — portfolio and Portfolio Studio

Next.js 16 (App Router), React, TypeScript, Tailwind, Supabase (optional CMS), Zod.

```
cp .env.example .env.local   # fill in only what you need
npm install
npm run dev                  # http://localhost:3000
npm run typecheck && npm run lint && npm run build
npm run preflight            # environment check before deploying
```

- Content lives in `src/content/seed.ts` (validated by `src/lib/content/schema.ts`) or, once set up, in Supabase via `/studio`.
- Studio setup: `docs/STUDIO_SETUP.md`. Deployment to Vercel: `docs/DEPLOYMENT.md`. Decisions and progress: `docs/DECISIONS.md`, `docs/PROGRESS.md`.
- Never commit `.env.local`. `SUPABASE_SECRET_KEY` stays on your computer.
