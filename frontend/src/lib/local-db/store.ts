import { promises as fs } from "fs";
import path from "path";
import type {
  Announcement,
  CommitteeMember,
  EventRow,
  GalleryImage,
  Participant,
  Payment,
  ProcessedImage,
  ResultRow,
  Sponsor,
} from "@/types/database";

/**
 * Local JSON-backed database used when Supabase isn't configured.
 * Server-only. Persists to frontend/.localdb/data.json (gitignored).
 */

export type EventRegistrationRow = {
  id: string;
  event_id: string;
  participant_type: "committee" | "participant";
  committee_member_id: string | null;
  participant_id: string | null;
  attended: boolean;
  attended_at: string | null;
  created_at: string;
};

type DB = {
  events: EventRow[];
  committee_members: CommitteeMember[];
  participants: Participant[];
  event_registrations: EventRegistrationRow[];
  payments: Payment[];
  processed_images: ProcessedImage[];
  sponsors: Sponsor[];
  gallery_images: GalleryImage[];
  announcements: Announcement[];
  results: ResultRow[];
  contact_messages: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    is_read: boolean;
    created_at: string;
  }[];
};

const DB_DIR = path.join(process.cwd(), ".localdb");
const DB_FILE = path.join(DB_DIR, "data.json");

function nowIso() {
  return new Date().toISOString();
}

function seedEvents(): EventRow[] {
  const base = {
    rules: [] as string[],
    image_url: null,
    is_active: true,
    created_at: nowIso(),
  };
  const rows: Omit<EventRow, "id">[] = [
    { ...base, title: "Best Manager", slug: "best-manager", category: "Management", description: "The flagship event. Boardroom dilemmas, stress interviews and a live case study.", rules: ["Individual event", "Formal dress code", "Three rounds"], venue: "Main Auditorium", event_date: "2026-01-22", event_time: "10:00 AM", registration_fee: 100, max_participants: 40, prize: "₹5,000 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: true, sort_order: 1 },
    { ...base, title: "IPL Auction", slug: "ipl-auction", category: "Finance", description: "Build the strongest squad with a fixed purse. Strategy, valuation and nerve.", rules: ["Teams of 3", "Purse limit on the day"], venue: "Seminar Hall", event_date: "2026-01-22", event_time: "11:30 AM", registration_fee: 150, max_participants: 20, prize: "₹4,000 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: true, sort_order: 2 },
    { ...base, title: "Ad Zap", slug: "ad-zap", category: "Marketing", description: "Create and perform a live advertisement for a surprise product.", rules: ["Teams of 4", "3 minute performance"], venue: "Open Stage", event_date: "2026-01-22", event_time: "01:00 PM", registration_fee: 100, max_participants: 15, prize: "₹3,000 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: true, sort_order: 3 },
    { ...base, title: "Stock Market Challenge", slug: "stock-market-challenge", category: "Finance", description: "A simulated trading floor with live price feeds. Beat the index.", rules: ["Teams of 2", "Three trading sessions"], venue: "Computer Lab", event_date: "2026-01-23", event_time: "10:00 AM", registration_fee: 120, max_participants: 25, prize: "₹3,500 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: true, sort_order: 4 },
    { ...base, title: "Business Quiz", slug: "business-quiz", category: "General", description: "Brands, budgets, taglines and tycoons. A rapid-fire ride through commerce.", rules: ["Teams of 2", "Prelims + finals"], venue: "Main Auditorium", event_date: "2026-01-23", event_time: "11:30 AM", registration_fee: 80, max_participants: 30, prize: "₹2,500 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: false, sort_order: 5 },
    { ...base, title: "Startup Pitch", slug: "startup-pitch", category: "Entrepreneurship", description: "Pitch your original business idea to a panel. Five slides, five minutes.", rules: ["Individual or duo", "5 min pitch"], venue: "Seminar Hall", event_date: "2026-01-23", event_time: "01:00 PM", registration_fee: 100, max_participants: 20, prize: "₹4,000 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: false, sort_order: 6 },
    { ...base, title: "Treasure Hunt", slug: "treasure-hunt", category: "Fun", description: "Clues scattered across campus, each a commerce riddle.", rules: ["Teams of 4", "Campus boundaries apply"], venue: "Campus Wide", event_date: "2026-01-23", event_time: "02:30 PM", registration_fee: 200, max_participants: 15, prize: "₹3,000", coordinator_name: "", coordinator_phone: "", is_featured: false, sort_order: 7 },
    { ...base, title: "Debate", slug: "debate", category: "General", description: "Motions from the world of business. Argue with data, win with delivery.", rules: ["Individual event", "English only"], venue: "Room 204", event_date: "2026-01-22", event_time: "02:00 PM", registration_fee: 60, max_participants: 24, prize: "₹2,000 + Trophy", coordinator_name: "", coordinator_phone: "", is_featured: false, sort_order: 8 },
  ];
  return rows.map((r) => ({ ...r, id: crypto.randomUUID() }));
}

function emptyDb(): DB {
  return {
    events: seedEvents(),
    committee_members: [],
    participants: [],
    event_registrations: [],
    payments: [],
    processed_images: [],
    sponsors: [],
    gallery_images: [],
    announcements: [
      {
        id: crypto.randomUUID(),
        title: "Registrations are open",
        body: "Committee and participant registration for EL COMMERCIO 2026 is now live.",
        is_pinned: true,
        is_visible: true,
        created_at: nowIso(),
      },
    ],
    results: [],
    contact_messages: [],
  };
}

/**
 * Always reads from disk. Next.js runs route handlers and page/RSC code in
 * separate module bundles, so a shared in-process cache would go stale between
 * a write (in one bundle) and a read (in another). The file is the source of
 * truth; for a single-machine local test tool, reading it each time is fine.
 */
async function readDb(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as DB;
  } catch {
    const fresh = emptyDb();
    await writeDb(fresh);
    return fresh;
  }
}

async function writeDb(db: DB): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

/** Read-only snapshot. */
export async function getDb(): Promise<DB> {
  return readDb();
}

/** Mutate the DB atomically. */
export async function mutateDb<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const db = await readDb();
  const result = await fn(db);
  await writeDb(db);
  return result;
}
