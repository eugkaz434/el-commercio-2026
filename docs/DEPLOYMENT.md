# Deployment Guide — all free tiers

Three pieces: Supabase (already done during setup), the Next.js frontend on
Vercel, and the FastAPI background-removal service.

## 1. Frontend → Vercel (Hobby, free)

1. Push this repository to GitHub.
2. [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. **Root Directory:** `frontend`
4. Environment variables (Project → Settings → Environment Variables):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | your service_role key (server-only) |
   | `NEXT_PUBLIC_BG_REMOVAL_API_URL` | your Render URL (or leave for later) |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-site.vercel.app` |

5. Deploy. Every push to `main` redeploys automatically.

## 2. Background removal → Render (free) — or a laptop

### Render

1. [render.com](https://render.com) → **New → Web Service** → connect the repo.
2. **Root Directory:** `backend` · **Runtime:** Docker.
3. Environment variable: `ALLOWED_ORIGINS=https://your-site.vercel.app`.
4. Deploy, then put the service URL into Vercel's
   `NEXT_PUBLIC_BG_REMOVAL_API_URL` and redeploy the frontend.

Free Render instances sleep after ~15 min idle; the first request after a
sleep takes ~30–60 s. Fine for a fest — or keep it warm on event morning by
opening `/health` in a browser tab that auto-refreshes.

### Laptop on the venue LAN (zero cloud)

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

Set `NEXT_PUBLIC_BG_REMOVAL_API_URL=http://<laptop-ip>:8000` and
`ALLOWED_ORIGINS` to your site URL. Browsers may block mixed content
(HTTPS site → HTTP service); prefer Render for the public site, laptop mode
for a registration-desk machine running `npm run dev` locally.

## 3. Supabase free-tier limits (plenty for one fest)

| Resource | Free limit | A big school fest uses |
|---|---|---|
| Database | 500 MB | < 10 MB |
| Storage | 1 GB | photos ≈ 200–500 MB |
| Bandwidth | 5 GB/mo | well under |
| Auth users | 50k | 1 admin |

Keep uploads ≤ 5 MB (already enforced) and you will not hit any limit.

## 4. Go-live checklist

- [ ] `supabase/schema.sql` run; admin user created and inserted into `admins`
- [ ] Vercel env vars set; site loads; `/admin/login` works
- [ ] UPI QR uploaded in Admin → Content → Payment / UPI
- [ ] Events reviewed (dates, fees, coordinators) in Admin → Events
- [ ] Countdown date set in Admin → Content → Homepage
- [ ] Contact details + socials updated in Admin → Content → Contact
- [ ] Test registration end-to-end, verify its payment, download certificate
- [ ] Background removal service reachable from the committee wizard
