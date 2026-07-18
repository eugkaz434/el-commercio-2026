# EL COMMERCIO 2026 Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete EL COMMERCIO 2026 fest portal: Next.js 15 frontend + Supabase schema + FastAPI rembg service, all on free tiers.

**Architecture:** Monorepo with `frontend/` (Next.js 15 App Router, direct Supabase access via RLS, service-role only in route handlers), `supabase/` (single schema.sql), `backend/` (FastAPI + rembg). No payment gateway — static UPI QR + manual verification.

**Tech Stack:** Next.js 15, TypeScript, Tailwind v4, shadcn/ui, Framer Motion, @supabase/ssr, Recharts, react-hook-form + zod, sonner, cmdk, xlsx, jspdf, jszip, jsQR, qrcode.react.

## Global Constraints

- Everything must run on free tiers (Vercel Hobby, Supabase Free, local/free-tier FastAPI). No paid API anywhere.
- No Razorpay or any payment gateway. UPI QR image (admin-uploadable) + transaction-reference capture + manual admin verification.
- Theme: dark navy metallic — #081229, #0F172A, #132238, #1E3A8A, #2563EB, #60A5FA; accents gold #FBBF24, silver #D1D5DB, white.
- TypeScript everywhere in frontend; `@/*` import alias; App Router only.
- Registration ID formats: committee `ELC26-C-<4 digits>`, participant `ELC26-P-<4 digits>`.
- Mobile responsive; `prefers-reduced-motion` respected; verification = `npm run build` + `npm run lint` pass.

---

### Task 1: Scaffold + design system

**Files:** Create `frontend/` via `create-next-app@15` (ts, tailwind, eslint, app, src-dir, alias `@/*`); `frontend/src/app/globals.css` (navy theme tokens, glass/gradient utilities); `frontend/src/app/layout.tsx` (fonts, metadata, providers); shadcn init + components (button, card, input, select, dialog, table, tabs, badge, textarea, label, checkbox, radio-group, skeleton, dropdown-menu, command, sonner, progress, accordion, sheet, avatar, separator, switch).

**Interfaces produces:** CSS utility classes `.glass-card`, `.gradient-border`, `.text-gradient-gold`; `cn()` from `@/lib/utils`.

- [ ] Scaffold app non-interactively; install deps (framer-motion @supabase/supabase-js @supabase/ssr recharts react-hook-form zod @hookform/resolvers sonner cmdk lucide-react date-fns xlsx jspdf jszip file-saver qrcode.react jsqr)
- [ ] Write globals.css theme + layout with next/font
- [ ] Verify: `npm run build` passes. Commit.

### Task 2: Database schema + Supabase lib + types

**Files:** Create `supabase/schema.sql` (all 14 tables from spec §4, RLS policies, storage buckets, seed data: 12 events, settings keys, sponsors); `frontend/src/lib/supabase/client.ts`, `server.ts`, `admin.ts`, `middleware.ts`; `frontend/src/types/database.ts`; `frontend/src/lib/validators.ts` (zod schemas); `frontend/src/lib/constants.ts`; `frontend/.env.example`.

**Interfaces produces:** `createClient()` (browser), `createServerSupabase()`, `createAdminClient()`; types `Event`, `CommitteeMember`, `Participant`, `Payment`, `SiteSettings` etc.; `committeeSchema`, `participantSchema`, `eventFilterSchema`.

- [ ] Write schema.sql with RLS exactly per spec §4
- [ ] Write clients, types, validators, constants, .env.example
- [ ] Verify build. Commit.

### Task 3: Shared components + hooks

**Files:** Create `frontend/src/components/shared/`: `navbar.tsx`, `footer.tsx`, `animated-blobs.tsx`, `section-heading.tsx`, `glass-card.tsx`, `countdown-timer.tsx`, `command-palette.tsx`, `scroll-progress.tsx`, `page-transition.tsx`, `motion.tsx` (fade/stagger presets); hooks `use-countdown.ts`, `use-debounce.ts`, `use-settings.ts`, `use-media-query.ts`.

**Interfaces produces:** `<Navbar/>`, `<Footer/>`, `<AnimatedBlobs/>`, `<CountdownTimer target={Date}/>`, `<SectionHeading eyebrow title sub/>`, motion presets `fadeUp`, `stagger`.

- [ ] Build components with Framer Motion + reduced-motion guard
- [ ] Verify build. Commit.

### Task 4: Home page

**Files:** `frontend/src/app/(public)/layout.tsx`, `page.tsx`; `frontend/src/components/home/`: `hero.tsx` (parallax + blobs + countdown), `about.tsx`, `featured-events.tsx`, `stats.tsx` (count-up), `sponsors.tsx`, `gallery-preview.tsx`, `faq.tsx`, `contact-cta.tsx`.

- [ ] Build sections reading events/sponsors/settings from Supabase server-side with static fallbacks
- [ ] Verify build. Commit.

### Task 5: Events pages

**Files:** `frontend/src/app/(public)/events/page.tsx`, `[slug]/page.tsx`; `frontend/src/components/events/event-card.tsx`, `events-explorer.tsx` (search + category filter + animations), `event-detail.tsx`.

- [ ] Build with search/filter (client) over server-fetched data; register CTA links
- [ ] Verify build. Commit.

### Task 6: Committee registration wizard

**Files:** `frontend/src/app/(public)/register/committee/page.tsx`; `frontend/src/components/register/committee-wizard.tsx`, `step-indicator.tsx`, `photo-upload.tsx` (preview, optional bg-removal call), `confirmation.tsx` (registration ID + QR + print); route handler `frontend/src/app/api/register/committee/route.ts` (service-role insert, ID generation, duplicate guard).

**Interfaces consumes:** `committeeSchema`, `createAdminClient()`.

- [ ] 3-step wizard (personal → events multi-select → photo upload w/ preview + optional "remove background") with progress bar
- [ ] Route handler: validate, generate `ELC26-C-xxxx`, upload photo to `photos` bucket, insert member + event_registrations
- [ ] Verify build. Commit.

### Task 7: Participant registration + UPI payment

**Files:** `frontend/src/app/(public)/register/participant/page.tsx`; `frontend/src/components/register/participant-form.tsx`, `payment-step.tsx` (UPI QR image from settings, downloadable, txn-ref input, optional screenshot upload), reuse `confirmation.tsx`; `frontend/src/app/api/register/participant/route.ts`.

- [ ] Form (name/school/state/phone?/email/gender/events) → fee summary → UPI QR step → confirmation with receipt
- [ ] Route handler: insert participant + registrations + payment (status pending)
- [ ] Verify build. Commit.

### Task 8: Background removal page + FastAPI service

**Files:** `backend/main.py` (FastAPI, `POST /remove-background`, `GET /health`, CORS), `backend/requirements.txt`, `backend/Dockerfile`, `backend/README.md`; `frontend/src/app/(public)/background-removal/page.tsx`; `frontend/src/components/bg-removal/bg-remover.tsx` (upload → original/processed previews → download PNG → store to `processed` bucket + processed_images row).

**Interfaces produces:** `POST {BG_API}/remove-background` multipart `file` → `image/png` bytes.

- [ ] Write FastAPI service; verify `python -c "import main"` in a 3.12 venv or document Docker path; smoke test /health
- [ ] Build frontend tool page with side-by-side previews
- [ ] Verify build. Commit.

### Task 9: Gallery, contact, announcements, leaderboard, verify, certificates

**Files:** `(public)/gallery/page.tsx` + `components/gallery/masonry.tsx`, `lightbox.tsx`; `(public)/contact/page.tsx` (map embed, form → announcements? no → `contact_messages` insert — add table to schema); `(public)/announcements/page.tsx`; `(public)/leaderboard/page.tsx`; `(public)/verify/page.tsx` (jsQR camera scanner → lookup registration); `(public)/certificates/page.tsx` (lookup by registration ID → jspdf download).

- [ ] Build all six pages; add `contact_messages` table to schema.sql
- [ ] Verify build. Commit.

### Task 10: Error/loading/SEO polish

**Files:** `frontend/src/app/not-found.tsx`, `error.tsx`, `(public)/loading.tsx`, `sitemap.ts`, `robots.ts`, `manifest.ts`; per-page `metadata`.

- [ ] Build 404/error/skeleton states + metadata
- [ ] Verify build. Commit.

### Task 11: Admin auth + shell + dashboard

**Files:** `frontend/src/middleware.ts` (guard `/admin`); `frontend/src/app/admin/login/page.tsx`; `frontend/src/app/admin/(panel)/layout.tsx` (sidebar, topbar, command palette); `dashboard/page.tsx` + `components/admin/overview-cards.tsx`, `dashboard-charts.tsx`, `recent-activity.tsx`; `frontend/src/lib/admin-queries.ts`.

- [ ] Supabase email/password login restricted to `admins` table membership
- [ ] Dashboard: today's registrations, revenue, pending payments, committee count, participants, images count + charts + activity feed
- [ ] Verify build. Commit.

### Task 12: Admin management pages

**Files:** `admin/(panel)/registrations/page.tsx` (+ `components/admin/registrations-table.tsx`: search/filter/edit dialog/delete/approve/export CSV+XLSX); `committee/page.tsx` (approve/reject/assign committee); `payments/page.tsx` (verify/reject, revenue cards); `images/page.tsx` (grid, search, download PNG, ZIP via jszip, delete); `analytics/page.tsx` (Recharts: per-event, revenue, department, daily); `events/page.tsx` (CRUD dialogs); `content/page.tsx` (site_settings editor: hero, countdown, stats, FAQs, contact, organizers, UPI QR upload; sponsors CRUD; gallery manager; announcements CRUD); `results/page.tsx` (leaderboard entry).

- [ ] Build each page against RLS-authenticated client; exports client-side
- [ ] Verify build. Commit.

### Task 13: Docs + deployment

**Files:** Root `README.md` (setup, Supabase steps, env vars, free deployment: Vercel + Supabase + Render/local Docker for FastAPI, admin bootstrap SQL), `frontend/.env.example`, `backend/.env.example`, `docs/DEPLOYMENT.md`.

- [ ] Write docs; final `npm run build` + `npm run lint`; commit.

## Self-Review

Spec coverage checked against spec §2–§8: all pages, admin modules, extra features (command palette ✓ toasts ✓ skeletons ✓ QR verify ✓ attendance ✓ certificates ✓ leaderboard ✓ announcements ✓) mapped to Tasks 1–13. `contact_messages` gap found and folded into Task 9. Verification is build/lint/smoke per spec §8.
