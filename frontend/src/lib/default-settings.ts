import type { SettingsMap } from "@/types/database";

/**
 * Static fallbacks mirroring the seed rows in supabase/schema.sql.
 * The site renders sensibly from these before Supabase is configured;
 * everything is editable later from Admin → Content.
 */
export const DEFAULT_SETTINGS: SettingsMap = {
  countdown: {
    target: "2026-01-22T09:00:00+05:30",
    label: "The market opens in",
  },
  hero: {
    eyebrow: "Chavara Public School, Pala",
    title_top: "EL",
    title_accent: "COMMERCIO",
    year: "2026",
    tagline:
      "The market opens January 22. Two days of commerce, strategy and spectacle.",
    cta_primary: "Register now",
    cta_secondary: "Browse events",
  },
  about: {
    heading: "A fest that runs like a market",
    body: "EL COMMERCIO is the annual commerce fest of Chavara Public School, Pala — two days where the campus turns into a trading floor. Auctions, ad wars, stock simulations and boardroom battles, judged by people who do this for a living.",
    highlights: [
      {
        title: "6 events",
        detail: "Treasure Hunt, Team Dance, IPL Auction, Best Management, Mock AD Launch, Football",
      },
      { title: "2 days", detail: "January 22–23, 2026" },
      { title: "Open to all", detail: "Schools across Kerala are invited" },
    ],
  },
  stats: {
    items: [
      { label: "Events", value: 6, suffix: "+" },
      { label: "Participants", value: 800, suffix: "+" },
      { label: "Schools", value: 25, suffix: "+" },
      { label: "Prize pool", value: 40, prefix: "₹", suffix: "K+" },
    ],
  },
  contact: {
    email: "elcommercio@chavarapala.org",
    phone: "+91 00000 00000",
    address: "Chavara Public School, Pala, Kottayam, Kerala",
    map_query: "Chavara Public School Pala",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    facebook: "https://facebook.com",
  },
  faq: {
    items: [
      {
        q: "Who can participate?",
        a: "Committee registration is open to students of Chavara Public School. Outside participation is open to high-school and higher-secondary students from any school.",
      },
      {
        q: "How do I pay the registration fee?",
        a: "Pay via UPI using the QR code shown at the end of registration, then enter your UPI transaction reference. Your slot is confirmed once the team verifies the payment.",
      },
      {
        q: "Can I register for multiple events?",
        a: "Yes, as long as the event timings do not clash. Check the schedule on each event card.",
      },
      {
        q: "Will I get a certificate?",
        a: "Every verified participant receives a digital participation certificate. Winners receive merit certificates and trophies.",
      },
      {
        q: "Is there an entry fee for the campus?",
        a: "No. Entry to the fest is free — fees apply only to competitive events you register for.",
      },
    ],
  },
  payment: {
    upi_qr_url: "",
    upi_id: "",
    payee_name: "EL COMMERCIO 2026",
    instructions:
      "Scan the QR with any UPI app. After paying, enter the 12-digit UPI transaction reference below.",
  },
  organizers: {
    items: [
      { name: "TBA", role: "Fest Coordinator", phone: "" },
      { name: "TBA", role: "Student Chair", phone: "" },
    ],
  },
  branding: {
    logo_url: "",
    wordmark: "EL COMMERCIO",
    wordmark_accent: "COMMERCIO",
    year: "2026",
    footer_tagline:
      "The annual commerce fest of Chavara Public School, Pala. Two days of auctions, pitches and market mayhem.",
  },
  backgrounds: {
    home: "",
    events: "",
    register: "",
    gallery: "",
    contact: "",
    leaderboard: "",
    announcements: "",
  },
};
