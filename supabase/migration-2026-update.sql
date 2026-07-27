-- ============================================================================
-- EL COMMERCIO 2026 — update migration
-- Run this ONCE in the Supabase SQL Editor if you already ran schema.sql before
-- this update. It adds the new committee role columns, the branding/background
-- settings, and replaces the events with the current 7. Safe to re-run.
-- ============================================================================

-- 1) New committee volunteer role columns (multi-select) ----------------------
alter table public.committee_members
  add column if not exists operations_bureau text[] not null default '{}',
  add column if not exists departments      text[] not null default '{}',
  add column if not exists duties           text[] not null default '{}';

-- 1b) New event columns: 2nd coordinator + 1st/2nd/3rd prizes ----------------
alter table public.events
  add column if not exists prize_first        text not null default '',
  add column if not exists prize_second       text not null default '',
  add column if not exists prize_third        text not null default '',
  add column if not exists coordinator2_name  text not null default '',
  add column if not exists coordinator2_phone text not null default '';

-- 2) Branding + per-page background settings ---------------------------------
insert into public.site_settings (key, value) values
  ('branding', '{"logo_url": "", "wordmark": "EL COMMERCIO", "wordmark_accent": "COMMERCIO", "year": "2026", "footer_tagline": "The annual commerce fest of Chavara Public School, Pala."}'),
  ('backgrounds', '{"home": "", "events": "", "register": "", "gallery": "", "contact": "", "leaderboard": "", "announcements": ""}')
on conflict (key) do nothing;

-- 3) Replace events with the current 7 ---------------------------------------
-- WARNING: this deletes existing events (and any event registrations attached).
-- Only run the DELETE if you have no real registrations yet. To keep existing
-- events instead, skip this block and edit events from Admin → Events.
delete from public.events;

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
