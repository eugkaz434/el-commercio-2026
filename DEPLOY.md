# Going live — EL COMMERCIO 2026

Goal: a permanent public website your students open on their phones, with an
admin panel you reach from any device. **100% free.** No credit card.

You'll use two free services:

- **Supabase** — the cloud database (stores registrations, photos, everything).
- **Vercel** — hosts the website and gives you the public link.

Total time: ~15 minutes. Do Part A first, then Part B.

---

## Part A — Supabase (the database)

1. Go to **https://supabase.com** → **Start your project** → sign in with GitHub or email (free).
2. **New project.** Name it `el-commercio`. Pick any region near you (e.g. *Mumbai*).
   Set a **database password** (save it somewhere). Click **Create** and wait ~2 min.
3. Left sidebar → **SQL Editor** → **New query**.
4. Open the file **`supabase/schema.sql`** from this project, copy **everything**,
   paste it into the query box, and click **Run**. You should see "Success".
   (This creates all the tables, security rules, storage folders and sample events.)
5. Create your admin login:
   - Left sidebar → **Authentication** → **Users** → **Add user** → **Create new user**.
   - Enter an **email** and **password** you'll remember. Tick **Auto Confirm User**. Create.
6. Make that user an admin:
   - Back to **SQL Editor** → **New query** → paste this, replacing the email with
     the one you just used, then **Run**:
     ```sql
     insert into public.admins (auth_user_id, name)
     select id, 'Fest Admin' from auth.users
     where email = 'REPLACE-WITH-YOUR-ADMIN-EMAIL';
     ```
7. Get your 3 keys: left sidebar → **Project Settings** (gear) → **API**. Keep this
   tab open — you'll copy three values in Part B:
   - **Project URL** (looks like `https://abcdxyz.supabase.co`)
   - **anon public** key (a long string)
   - **service_role** key (another long string — this one is secret, never share it)

---

## Part B — Vercel (the website)

1. Go to **https://vercel.com** → **Sign up** with your **GitHub** account (free).
2. **Add New… → Project.** Find the repo **`el-commercio-2026`** and click **Import**.
3. **Important — set the Root Directory:**
   - Click **Edit** next to *Root Directory* and choose the **`frontend`** folder.
   (The website code lives in `frontend/`; Vercel needs to know that.)
4. Open **Environment Variables** and add these four (name → value):

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Project URL from A‑7 |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon public key from A‑7 |
   | `SUPABASE_SERVICE_ROLE_KEY` | your service_role key from A‑7 |
   | `NEXT_PUBLIC_SITE_URL` | leave blank for now, or your Vercel URL once you know it |

5. Click **Deploy** and wait ~2 minutes. You'll get a link like
   **`https://el-commercio-2026.vercel.app`** — that's your public website. 🎉

That's it. As soon as those Supabase keys are present, the site automatically
switches from local test mode to the real cloud database.

---

## Part C — First things to do on the live site

1. Visit **`your-link.vercel.app/admin/login`** and sign in with the email/password
   from Part A‑5.
2. Go to **Content → Payment / UPI** and upload your **UPI QR image** so participants
   can pay. Fill in your UPI ID and payee name.
3. Go to **Content → Homepage / Contact** and update the countdown date, contact
   details and social links.
4. Go to **Events** and adjust events, fees, coordinators as you like.
5. Share the main link (`your-link.vercel.app`) with students — they tap **Register**.

### Updating the site later
Any change you push to GitHub's `main` branch redeploys automatically. Or edit
most things live from the admin **Content** tab — no redeploy needed.

---

## Optional — automatic photo background removal

Committee registration works fine without this (it just keeps the original photo).
If you want the automatic background cut‑out, deploy the small Python service in
`backend/` for free on **Render** (see `backend/README.md`), then add its URL as
a Vercel env var `NEXT_PUBLIC_BG_REMOVAL_API_URL` and redeploy. Safe to skip for now.

---

## Free-tier limits (plenty for a school fest)

- Supabase free: 500 MB database, 1 GB file storage, 50,000 monthly users.
- Vercel free (Hobby): unlimited for a non-commercial site like this.

If you ever hit a limit you'll get an email; nothing charges you automatically.
