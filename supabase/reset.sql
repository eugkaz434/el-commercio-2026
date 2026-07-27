-- ============================================================================
-- EL COMMERCIO 2026 — FULL RESET (fixes "registration error in all sectors")
-- Your live database drifted out of sync with the app. This drops the app
-- tables and recreates them to match the current code exactly, then re-seeds
-- the 7 events. Run this ONCE in Supabase → SQL Editor.
--
-- ⚠️ This deletes existing registrations/events. Safe now (you're still testing).
-- After running, log in at /admin/login with ID eugeneking and your password.
-- ============================================================================

drop table if exists public.event_registrations cascade;
drop table if exists public.payments cascade;
drop table if exists public.processed_images cascade;
drop table if exists public.certificates cascade;
drop table if exists public.results cascade;
drop table if exists public.contact_messages cascade;
drop table if exists public.committee_members cascade;
drop table if exists public.participants cascade;
drop table if exists public.events cascade;
drop table if exists public.sponsors cascade;
drop table if exists public.gallery_images cascade;
drop table if exists public.announcements cascade;
drop table if exists public.site_settings cascade;
drop table if exists public.admins cascade;

-- Recreate everything fresh from the current schema:

-- ============================================================================
-- EL COMMERCIO 2026 — Supabase schema
-- Run this whole file in the Supabase SQL Editor (Dashboard → SQL → New query).
-- Safe to re-run: objects are created with IF NOT EXISTS / OR REPLACE.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- TABLES
-- ---------------------------------------------------------------------------

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'General',
  description text not null default '',
  rules text[] not null default '{}',
  venue text not null default 'TBA',
  event_date date,
  event_time text not null default '',
  registration_fee numeric not null default 0,
  max_participants int not null default 0, -- 0 = unlimited
  prize text not null default '',
  prize_first text not null default '',
  prize_second text not null default '',
  prize_third text not null default '',
  coordinator_name text not null default '',
  coordinator_phone text not null default '',
  coordinator2_name text not null default '',
  coordinator2_phone text not null default '',
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.committee_members (
  id uuid primary key default gen_random_uuid(),
  registration_id text not null unique,
  name text not null,
  email text not null,
  gender text not null,
  operations_bureau text[] not null default '{}', -- bureau roles (multi)
  departments text[] not null default '{}',       -- departments (multi)
  duties text[] not null default '{}',            -- duties (multi)
  photo_url text,           -- original upload
  processed_photo_url text, -- background-removed PNG
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  assigned_committee text,
  created_at timestamptz not null default now(),
  unique (email)
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  registration_id text not null unique,
  name text not null,
  school text not null,
  state text not null default '',
  phone text,
  email text not null,
  gender text not null,
  payment_status text not null default 'pending' check (payment_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  participant_type text not null check (participant_type in ('committee','participant')),
  committee_member_id uuid references public.committee_members (id) on delete cascade,
  participant_id uuid references public.participants (id) on delete cascade,
  attended boolean not null default false,
  attended_at timestamptz,
  created_at timestamptz not null default now(),
  check (
    (participant_type = 'committee' and committee_member_id is not null and participant_id is null) or
    (participant_type = 'participant' and participant_id is not null and committee_member_id is null)
  )
);

create unique index if not exists uq_event_reg_committee
  on public.event_registrations (event_id, committee_member_id)
  where committee_member_id is not null;
create unique index if not exists uq_event_reg_participant
  on public.event_registrations (event_id, participant_id)
  where participant_id is not null;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants (id) on delete cascade,
  amount numeric not null default 0,
  upi_reference text,
  screenshot_url text,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.processed_images (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  original_url text,
  processed_url text not null,
  source text not null default 'public' check (source in ('public','committee')),
  committee_member_id uuid references public.committee_members (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier text not null default 'partner' check (tier in ('title','gold','silver','partner')),
  logo_url text,
  website text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  category text not null default 'Fest',
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  is_pinned boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  registration_id text not null,
  participant_name text not null,
  event_title text not null,
  cert_type text not null default 'participation' check (cert_type in ('participation','winner','runner-up')),
  issued_at timestamptz not null default now()
);

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  position int not null check (position between 1 and 3),
  winner_name text not null,
  winner_detail text not null default '', -- school / class
  points int not null default 0,
  created_at timestamptz not null default now(),
  unique (event_id, position)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null default 'Admin',
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- HELPER: is the current user an admin?
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where auth_user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------------

alter table public.events enable row level security;
alter table public.committee_members enable row level security;
alter table public.participants enable row level security;
alter table public.event_registrations enable row level security;
alter table public.payments enable row level security;
alter table public.processed_images enable row level security;
alter table public.sponsors enable row level security;
alter table public.gallery_images enable row level security;
alter table public.announcements enable row level security;
alter table public.certificates enable row level security;
alter table public.results enable row level security;
alter table public.contact_messages enable row level security;
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;

-- Public read of content tables
drop policy if exists "public read events" on public.events;
create policy "public read events" on public.events for select using (true);

drop policy if exists "public read sponsors" on public.sponsors;
create policy "public read sponsors" on public.sponsors for select using (true);

drop policy if exists "public read gallery" on public.gallery_images;
create policy "public read gallery" on public.gallery_images for select using (is_visible = true or public.is_admin());

drop policy if exists "public read announcements" on public.announcements;
create policy "public read announcements" on public.announcements for select using (is_visible = true or public.is_admin());

drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select using (true);

drop policy if exists "public read results" on public.results;
create policy "public read results" on public.results for select using (true);

drop policy if exists "public read certificates" on public.certificates;
create policy "public read certificates" on public.certificates for select using (true);

-- Public inserts (registrations flow) — server route handlers use service role,
-- but these policies also allow direct anon inserts from the client if needed.
drop policy if exists "public insert processed images" on public.processed_images;
create policy "public insert processed images" on public.processed_images for insert with check (true);

drop policy if exists "public insert contact" on public.contact_messages;
create policy "public insert contact" on public.contact_messages for insert with check (true);

-- Admin full access
do $$
declare t text;
begin
  foreach t in array array[
    'events','committee_members','participants','event_registrations','payments',
    'processed_images','sponsors','gallery_images','announcements','certificates',
    'results','contact_messages','site_settings'
  ] loop
    execute format('drop policy if exists "admin all %1$s" on public.%1$I', t);
    execute format(
      'create policy "admin all %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())',
      t
    );
  end loop;
end $$;

-- Admins table: an admin can read the admin list
drop policy if exists "admin read admins" on public.admins;
create policy "admin read admins" on public.admins for select using (public.is_admin());

-- ---------------------------------------------------------------------------
-- STORAGE BUCKETS (public)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('photos', 'photos', true),
  ('processed', 'processed', true),
  ('gallery', 'gallery', true),
  ('payments', 'payments', true),
  ('assets', 'assets', true)
on conflict (id) do nothing;

drop policy if exists "public read storage" on storage.objects;
create policy "public read storage" on storage.objects
  for select using (bucket_id in ('photos','processed','gallery','payments','assets'));

drop policy if exists "public upload registration media" on storage.objects;
create policy "public upload registration media" on storage.objects
  for insert with check (bucket_id in ('photos','processed','payments'));

drop policy if exists "admin manage storage" on storage.objects;
create policy "admin manage storage" on storage.objects
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- SEED DATA
-- ---------------------------------------------------------------------------

insert into public.events
  (title, slug, category, description, rules, venue, event_date, event_time, registration_fee, max_participants, prize, coordinator_name, coordinator_phone, is_featured, sort_order)
values
  ('Best Management', 'best-management', 'Management',
   'The flagship event. Face boardroom dilemmas, stress interviews and a live case study to prove you can run the show.',
   array['Individual event','Formal dress code mandatory','Multiple elimination rounds','Judges'' decision is final'],
   'Main Auditorium', '2026-01-22', '10:00 AM', 100, 40, '₹5,000 + Trophy', 'TBA', '', true, 1),
  ('Treasure Hunt', 'treasure-hunt', 'Fun',
   'Clues scattered across campus, each one a riddle. First team to the vault wins.',
   array['Teams of 4','Campus boundaries apply','No vehicles','First correct finish wins'],
   'Campus Wide', '2026-01-22', '11:30 AM', 150, 20, '₹3,000 + Trophy', 'TBA', '', true, 2),
  ('IPL Auction', 'ipl-auction', 'Finance',
   'Build the strongest squad with a fixed purse. Strategy, valuation and nerve — the hammer waits for no one.',
   array['Teams of 3','Purse limit announced on the day','No electronic gadgets','Judges'' decision is final'],
   'Seminar Hall', '2026-01-22', '01:00 PM', 150, 20, '₹4,000 + Trophy', 'TBA', '', true, 3),
  ('Ad Wars', 'ad-wars', 'Marketing',
   'Create and perform a live advertisement for a surprise product. Wit sells, cringe fails.',
   array['Teams of 4','5 minutes prep, 3 minutes performance','Props allowed','English or Malayalam'],
   'Open Stage', '2026-01-22', '02:30 PM', 100, 15, '₹3,000 + Trophy', 'TBA', '', true, 4),
  ('Team Dance', 'team-dance', 'Creative',
   'Bring the floor alive. Choreograph and perform a group routine judged on energy, sync and creativity.',
   array['Teams of 4–10','6 minutes maximum','Bring your own music track','Props allowed'],
   'Main Stage', '2026-01-23', '10:00 AM', 200, 12, '₹5,000 + Trophy', 'TBA', '', false, 5),
  ('Football', 'football', 'Fun',
   '5-a-side knockout tournament. Skill, stamina and teamwork on the field.',
   array['Teams of 5 + substitutes','Knockout format','Studs allowed','Referee''s decision is final'],
   'School Ground', '2026-01-23', '11:30 AM', 250, 16, '₹5,000 + Trophy', 'TBA', '', false, 6),
  ('Carnival', 'carnival', 'Fun',
   'The fest carnival — stalls, games, food and fun for everyone. Entry open to all.',
   array['Open to all','No pre-registration fee to attend','Spot prizes throughout the day'],
   'Campus Grounds', '2026-01-23', '12:30 PM', 0, 0, 'Spot prizes', 'TBA', '', false, 7)
on conflict (slug) do nothing;

insert into public.site_settings (key, value) values
  ('countdown', '{"target": "2026-01-22T09:00:00+05:30", "label": "The market opens in"}'),
  ('hero', '{"eyebrow": "Chavara Public School, Pala", "title_top": "EL", "title_accent": "COMMERCIO", "year": "2026", "tagline": "The market opens January 22. Two days of commerce, strategy and spectacle.", "cta_primary": "Register now", "cta_secondary": "Browse events"}'),
  ('about', '{"heading": "A fest that runs like a market", "body": "EL COMMERCIO is the annual commerce fest of Chavara Public School, Pala — two days where the campus turns into a trading floor. Auctions, ad wars, stock simulations and boardroom battles, judged by people who do this for a living.", "highlights": [{"title": "6 events", "detail": "Treasure Hunt, Team Dance, IPL Auction, Best Management, Mock AD Launch, Football"}, {"title": "2 days", "detail": "January 22–23, 2026"}, {"title": "Open to all", "detail": "Schools across Kerala are invited"}]}'),
  ('stats', '{"items": [{"label": "Events", "value": 6, "suffix": "+"}, {"label": "Participants", "value": 800, "suffix": "+"}, {"label": "Schools", "value": 25, "suffix": "+"}, {"label": "Prize pool", "value": 40, "prefix": "₹", "suffix": "K+"}]}'),
  ('contact', '{"email": "elcommercio@chavarapala.org", "phone": "+91 00000 00000", "address": "Chavara Public School, Pala, Kottayam, Kerala", "map_query": "Chavara Public School Pala", "instagram": "https://instagram.com", "youtube": "https://youtube.com", "facebook": "https://facebook.com"}'),
  ('faq', '{"items": [{"q": "Who can participate?", "a": "Committee registration is open to students of Chavara Public School. Outside participation is open to high-school and higher-secondary students from any school."}, {"q": "How do I pay the registration fee?", "a": "Pay via UPI using the QR code shown at the end of registration, then enter your UPI transaction reference. Your slot is confirmed once the team verifies the payment."}, {"q": "Can I register for multiple events?", "a": "Yes, as long as the event timings do not clash. Check the schedule on each event card."}, {"q": "Will I get a certificate?", "a": "Every verified participant receives a digital participation certificate. Winners receive merit certificates and trophies."}, {"q": "Is there an entry fee for the campus?", "a": "No. Entry to the fest is free — fees apply only to competitive events you register for."}]}'),
  ('payment', '{"upi_qr_url": "", "upi_id": "", "payee_name": "EL COMMERCIO 2026", "instructions": "Scan the QR with any UPI app. After paying, enter the 12-digit UPI transaction reference below."}'),
  ('organizers', '{"items": [{"name": "TBA", "role": "Fest Coordinator", "phone": ""}, {"name": "TBA", "role": "Student Chair", "phone": ""}]}'),
  ('branding', '{"logo_url": "", "wordmark": "EL COMMERCIO", "wordmark_accent": "COMMERCIO", "year": "2026", "footer_tagline": "The annual commerce fest of Chavara Public School, Pala. Two days of auctions, pitches and market mayhem."}'),
  ('backgrounds', '{"home": "", "events": "", "register": "", "gallery": "", "contact": "", "leaderboard": "", "announcements": ""}')
on conflict (key) do nothing;

insert into public.sponsors (name, tier, website, sort_order) values
  ('Your Title Sponsor', 'title', '', 1),
  ('Gold Sponsor', 'gold', '', 2),
  ('Silver Sponsor', 'silver', '', 3)
on conflict do nothing;

insert into public.announcements (title, body, is_pinned) values
  ('Registrations are open', 'Committee and outside-participant registration for EL COMMERCIO 2026 is now live. Slots for stage events are limited.', true)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- ADMIN BOOTSTRAP
-- 1. Create your admin login in  Authentication → Users → Add user
--    (set an email + password, tick "Auto Confirm User").
-- 2. Come back here, put that same email below, and run just these 3 lines.
--    (No need to copy any UUID — it's looked up by email.)
--
--   insert into public.admins (auth_user_id, name)
--   select id, 'Fest Admin' from auth.users
--   where email = 'REPLACE-WITH-YOUR-ADMIN-EMAIL';
-- ---------------------------------------------------------------------------
