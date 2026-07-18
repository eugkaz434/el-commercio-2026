# EL COMMERCIO 2026 — Commerce Fest Management Portal — Design

**Date:** 2026-07-18
**Organization:** Chavara Public School, Pala
**Status:** Approved (user-provided spec; free-tier constraint confirmed by user)

## 1. Goal

A production-ready fest management portal that looks like a premium SaaS product
(Apple / Stripe / Linear / Vercel aesthetic), with public pages, two registration
flows, AI background removal, and a full admin panel. **Zero-cost constraint:**
every service used must have a free tier sufficient for a single school event.

## 2. Cost-zero decisions (locked)

| Concern | Decision | Why free |
|---|---|---|
| Hosting (frontend) | Vercel Hobby | Free for non-commercial |
| Database + Auth + Storage | Supabase Free tier | 500 MB DB, 1 GB storage, 50k MAU |
| Payments | **No Razorpay.** Static UPI QR image (admin-uploadable). Participant pays via any UPI app, enters the UPI transaction reference; admin manually verifies in Payment Management. | No gateway fees, no KYC |
| Background removal | Python FastAPI + rembg, run locally or on Render/HF Spaces free tier | Open-source model (u2net) |
| Email confirmation | On-screen confirmation + downloadable/printable receipt with QR code. No email provider dependency. | No SMTP/API cost |
| Certificates | Client-side PDF generation (jspdf) | No server cost |
| Excel/CSV export | Client-side SheetJS (xlsx) / CSV | No server cost |
| QR verification / attendance | Browser camera + jsQR decoding of receipt QR | No hardware/SaaS |

## 3. Architecture

Monorepo, two deployable units:

```
euegene/
├── frontend/          Next.js 15 (App Router, TS, Tailwind, shadcn/ui, Framer Motion)
├── backend/           Python FastAPI + rembg (single endpoint service)
├── supabase/          schema.sql (tables, RLS, seed), storage buckets doc
└── docs/              specs, plans, deployment guide
```

- Frontend talks to Supabase directly via `@supabase/ssr` (anon key + RLS for
  public writes; authenticated admin session for management).
- Frontend talks to the FastAPI service only from the background-removal page
  (`NEXT_PUBLIC_BG_REMOVAL_API_URL`).
- No custom Node backend: Supabase RLS + a handful of Next.js route handlers
  (server-side, service-role key) cover privileged operations.

## 4. Database schema (Supabase PostgreSQL)

Tables (all with `id uuid pk default gen_random_uuid()`, `created_at`):

- **events** — title, slug, category, description, rules[], venue, event_date,
  event_time, registration_fee, max_participants, prize, coordinator_name,
  coordinator_phone, image_url, is_featured, is_active
- **committee_members** — name, admission_number, department, class, email,
  gender, photo_url, processed_photo_url, status (pending/approved/rejected),
  assigned_committee, registration_id (human code `ELC26-C-xxxx`)
- **participants** — name, school, state, phone, email, gender,
  registration_id (`ELC26-P-xxxx`), payment_status
- **event_registrations** — event_id FK, participant_type
  (committee/participant), committee_member_id FK nullable,
  participant_id FK nullable, attended bool, attended_at
- **payments** — participant_id FK, amount, upi_reference, screenshot_url,
  status (pending/verified/rejected), verified_at, notes
- **processed_images** — original_url, processed_url, source
  (committee/public), committee_member_id FK nullable, file_name
- **sponsors** — name, tier (title/gold/silver/partner), logo_url, website, sort_order
- **gallery_images** — image_url, caption, category, sort_order, is_visible
- **announcements** — title, body, is_pinned, is_visible
- **certificates** — registration_id, participant_name, event_title, cert_type
  (participation/winner/runner-up), issued_at
- **results** — event_id FK, position (1/2/3), registrant name + points (leaderboard)
- **admins** — auth_user_id (FK to auth.users), name, role
- **site_settings** — key (text pk), value (jsonb): countdown target, hero copy,
  contact info, UPI QR image URL, fest stats, FAQ items, organizers

**RLS:** public `SELECT` on events/sponsors/gallery/announcements/site_settings/results;
public `INSERT` on committee_members/participants/event_registrations/payments/processed_images;
everything else (UPDATE/DELETE/management SELECT) requires an authenticated user
present in `admins`. Service-role key used only in server route handlers.

**Storage buckets (public):** `photos` (committee uploads), `processed`
(transparent PNGs), `gallery`, `payments` (screenshots), `assets` (UPI QR, sponsor logos).

## 5. Frontend

### Design system
- Dark navy metallic theme (default dark). Palette: #081229 base, #0F172A /
  #132238 surfaces, #1E3A8A / #2563EB / #60A5FA blues, gold #FBBF24, silver #D1D5DB.
- Glassmorphism cards, gradient borders, layered shadows, animated blobs,
  parallax hero, Framer Motion micro-interactions, reduced-motion respected.
- Fonts via `next/font`: display + body pairing.

### Public routes
`/` (hero, countdown, about, featured events, stats, sponsors, gallery preview,
FAQ, contact CTA) · `/events` (search/filter/cards) · `/events/[slug]` ·
`/register/committee` (3-step wizard + optional bg-removal + photo upload) ·
`/register/participant` (form + events + UPI QR payment step) ·
`/background-removal` (public tool) · `/gallery` (masonry + lightbox) ·
`/contact` · `/announcements` · `/leaderboard` · `/verify` (QR scanner) ·
`/certificates` (lookup + PDF download) · 404 / error / loading states.

### Admin routes (`/admin`, Supabase auth, middleware-guarded)
`/admin/login` · dashboard (overview cards, charts, recent activity) ·
registrations (search/filter/edit/delete/approve/export) · committee
(approve/reject/assign) · payments (verify, revenue analytics) · images
(view/search/download PNG/ZIP/delete) · analytics (Recharts) · events CRUD ·
content settings (homepage, countdown, sponsors, gallery, announcements,
organizers, UPI QR upload) · results entry (leaderboard).

### Extra features
Command palette (cmdk, ⌘K), toast notifications (sonner), loading skeletons,
progress bars in wizards, announcements ticker, attendance scanner, certificate
generator, leaderboard.

## 6. Backend (FastAPI)

- `POST /remove-background` — multipart image in, transparent PNG out (rembg u2net).
- `GET /health`.
- CORS restricted to configured frontend origins.
- Requires Python 3.10–3.12 (onnxruntime constraint; local machine has 3.14 →
  Dockerfile provided with python:3.12-slim).

## 7. Error handling & performance

- Zod validation on every form; server-side re-validation in route handlers.
- Duplicate-registration guard (unique email+event; friendly error).
- Image upload limits (≤5 MB, jpeg/png/webp) enforced client + storage policy.
- Lazy loading, `next/image`, metadata/OG per page, skeletons, custom
  404/error pages, accessibility (focus states, aria, contrast, reduced motion).

## 8. Testing / verification

- `npm run build` + `npm run lint` must pass.
- FastAPI service: import check + endpoint smoke test.
- Manual flows documented in README (register → admin verify → export).

## 9. Out of scope

Razorpay/any paid gateway, email sending, SMS, multi-admin roles/permissions,
i18n.
