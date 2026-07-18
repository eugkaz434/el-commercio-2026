# EL COMMERCIO 2026 — Fest Management Portal

The complete web platform for **EL COMMERCIO 2026**, the commerce fest of
**Chavara Public School, Pala** — public fest site, registrations, AI photo
background removal, and a full admin panel.

**Total running cost: ₹0.** Every service used has a free tier that
comfortably covers a school event.

## What's inside

```
euegene/
├── frontend/     Next.js 15 · TypeScript · Tailwind v4 · shadcn/ui · Framer Motion
├── backend/      Python FastAPI + rembg (AI background removal)
├── supabase/     schema.sql — tables, security policies, storage buckets, seed data
└── docs/         design spec, implementation plan, deployment guide
```

| Area | Features |
|---|---|
| Public site | Hero + countdown, ticker, events (search/filter), gallery + lightbox, leaderboard, announcements, FAQ, contact + map |
| Registration | Committee (3-step wizard + ID photo + optional AI background removal) · Participants (events + UPI QR payment) · instant QR pass |
| Tools | Background remover (upload → transparent PNG), QR pass verification, attendance scanner, certificate PDF generator |
| Admin panel | Dashboard with charts, registrations (edit/delete/export CSV+Excel), committee approvals, payment verification, image manager (ZIP download), events CRUD, results/leaderboard, full content editor (hero, countdown, FAQs, sponsors, gallery, announcements, **UPI QR upload**) |

## Payments — how the free UPI flow works

There is **no payment gateway** (no Razorpay, no fees, no KYC):

1. Admin uploads their UPI QR image in **Admin → Content → Payment / UPI**
   (export it from GPay/PhonePe/Paytm or a bank app).
2. During registration, participants see the amount + QR, pay in their UPI
   app, and enter the transaction reference (optionally a screenshot).
3. Admin matches the reference against their bank statement in
   **Admin → Payments** and hits **Verify**. Certificates and leaderboard
   eligibility unlock on verification.

## Setup (≈15 minutes)

### 1. Supabase (free)

1. Create a project at [supabase.com](https://supabase.com) (Free plan).
2. Open **SQL Editor**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), run it.
   This creates all tables, security policies, storage buckets and seed events.
3. **Authentication → Users → Add user**: create your admin email + password.
4. Copy the new user's UUID, then run in SQL Editor:
   ```sql
   insert into public.admins (auth_user_id, name) values ('<that-uuid>', 'Fest Admin');
   ```
5. **Project Settings → API**: copy the Project URL, `anon` key and
   `service_role` key.

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local   # paste your Supabase values
npm install
npm run dev                  # http://localhost:3000
```

Log in at `/admin/login` with the user you created.

### 3. Background removal service (optional but recommended)

Needs Python 3.10–3.12 (or Docker) — see [`backend/README.md`](backend/README.md).

```bash
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The frontend points at it via `NEXT_PUBLIC_BG_REMOVAL_API_URL`. If the service
is down, registration still works — the "remove background" button simply
falls back to the original photo.

## Deployment (all free)

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the step-by-step. Summary:

| Piece | Where | Plan |
|---|---|---|
| Frontend | Vercel | Hobby (free) |
| Database / auth / storage | Supabase | Free |
| Background removal | Render (Docker) or a laptop on the venue LAN | Free |

## Event-day cheat sheet

- **Gate**: open `/verify` (any phone) → scan the QR on the visitor's receipt.
- **Attendance**: Admin → Results & attendance → scanner.
- **Results**: Admin → Results — instantly live on `/leaderboard`.
- **Certificates**: participants self-serve at `/certificates` after their
  payment/approval is verified.
- **Exports**: Admin → Registrations → CSV / Excel.

## Tech notes

- Registration IDs: `ELC26-C-XXXX` (committee) / `ELC26-P-XXXX` (participants).
- Row-level security: the public can only read published content and submit
  registrations; every management operation requires an authenticated user in
  the `admins` table. The `service_role` key is used only inside server route
  handlers.
- Exports, ZIP bundling and certificate PDFs are all generated client-side —
  zero server cost.
