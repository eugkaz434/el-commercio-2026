/** Row types mirroring supabase/schema.sql. */

export type EventRow = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  rules: string[];
  venue: string;
  event_date: string | null;
  event_time: string;
  registration_fee: number;
  max_participants: number;
  prize: string;
  prize_first: string;
  prize_second: string;
  prize_third: string;
  coordinator_name: string;
  coordinator_phone: string;
  coordinator2_name: string;
  coordinator2_phone: string;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type CommitteeStatus = "pending" | "approved" | "rejected";

export type CommitteeMember = {
  id: string;
  registration_id: string;
  name: string;
  email: string;
  gender: string;
  operations_bureau: string[];
  departments: string[];
  duties: string[];
  photo_url: string | null;
  processed_photo_url: string | null;
  status: CommitteeStatus;
  assigned_committee: string | null;
  created_at: string;
  event_registrations?: { events: { title: string } | null }[];
};

export type PaymentStatus = "pending" | "verified" | "rejected";

export type Participant = {
  id: string;
  registration_id: string;
  name: string;
  school: string;
  state: string;
  phone: string | null;
  email: string;
  gender: string;
  payment_status: PaymentStatus;
  created_at: string;
  event_registrations?: { events: { title: string } | null }[];
};

export type EventRegistration = {
  id: string;
  event_id: string;
  participant_type: "committee" | "participant";
  committee_member_id: string | null;
  participant_id: string | null;
  attended: boolean;
  attended_at: string | null;
  created_at: string;
  events?: Pick<EventRow, "title" | "slug" | "category">;
};

export type Payment = {
  id: string;
  participant_id: string;
  amount: number;
  upi_reference: string | null;
  screenshot_url: string | null;
  status: PaymentStatus;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
  participants?: Participant;
};

export type ProcessedImage = {
  id: string;
  file_name: string;
  original_url: string | null;
  processed_url: string;
  source: "public" | "committee";
  committee_member_id: string | null;
  created_at: string;
};

export type Sponsor = {
  id: string;
  name: string;
  tier: "title" | "gold" | "silver" | "partner";
  logo_url: string | null;
  website: string | null;
  sort_order: number;
  created_at: string;
};

export type GalleryImage = {
  id: string;
  image_url: string;
  caption: string;
  category: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  is_pinned: boolean;
  is_visible: boolean;
  created_at: string;
};

export type Certificate = {
  id: string;
  registration_id: string;
  participant_name: string;
  event_title: string;
  cert_type: "participation" | "winner" | "runner-up";
  issued_at: string;
};

export type ResultRow = {
  id: string;
  event_id: string;
  position: number;
  winner_name: string;
  winner_detail: string;
  points: number;
  created_at: string;
  events?: Pick<EventRow, "title" | "category">;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

/** site_settings values (key → shape) */

export type CountdownSettings = { target: string; label: string };

export type HeroSettings = {
  eyebrow: string;
  title_top: string;
  title_accent: string;
  year: string;
  tagline: string;
  cta_primary: string;
  cta_secondary: string;
};

export type AboutSettings = {
  heading: string;
  body: string;
  highlights: { title: string; detail: string }[];
};

export type StatsSettings = {
  items: { label: string; value: number; prefix?: string; suffix?: string }[];
};

export type ContactSettings = {
  email: string;
  phone: string;
  address: string;
  map_query: string;
  instagram: string;
  youtube: string;
  facebook: string;
};

export type FaqSettings = { items: { q: string; a: string }[] };

export type PaymentSettings = {
  upi_qr_url: string;
  upi_id: string;
  payee_name: string;
  instructions: string;
};

export type OrganizersSettings = {
  items: { name: string; role: string; phone: string }[];
};

export type BrandingSettings = {
  logo_url: string;
  wordmark: string;
  wordmark_accent: string;
  year: string;
  footer_tagline: string;
};

/** Optional background image URL per public page (empty = default gradient). */
export type BackgroundsSettings = {
  home: string;
  events: string;
  register: string;
  gallery: string;
  contact: string;
  leaderboard: string;
  announcements: string;
};

export type BackgroundKey = keyof BackgroundsSettings;

export type SettingsMap = {
  countdown: CountdownSettings;
  hero: HeroSettings;
  about: AboutSettings;
  stats: StatsSettings;
  contact: ContactSettings;
  faq: FaqSettings;
  payment: PaymentSettings;
  organizers: OrganizersSettings;
  branding: BrandingSettings;
  backgrounds: BackgroundsSettings;
};

export type SettingsKey = keyof SettingsMap;
