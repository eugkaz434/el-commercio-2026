export const SITE_NAME = "EL COMMERCIO 2026";
export const SCHOOL_NAME = "Chavara Public School, Pala";

/**
 * Committee-volunteer role choices — all multi-select at registration.
 * Editing these lists updates the registration form and admin views.
 */
export const OPERATIONS_BUREAU = [
  "Event Coordinators",
  "Head Coordinators",
  "Treasurer (Finance & Sponsorship)",
  "Finance Director",
  "Communication & PR",
  "Creative & Media",
] as const;

export const DEPARTMENTS = [
  "Hospitality Department",
  "Catering & Refreshments",
  "Decor & Design Department",
  "Stage Operations Department",
] as const;

export const DUTIES = [
  "Registration",
  "Volunteers",
  "Promotion",
  "Conduct oversee",
  "Stage operations",
] as const;

/** Assignable committees for the admin panel (mirrors the departments/bureau). */
export const COMMITTEES = [...OPERATIONS_BUREAU, ...DEPARTMENTS] as const;

export const EVENT_CATEGORIES = [
  "Management",
  "Finance",
  "Marketing",
  "Entrepreneurship",
  "Creative",
  "General",
  "Fun",
] as const;


export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const BG_REMOVAL_API_URL =
  process.env.NEXT_PUBLIC_BG_REMOVAL_API_URL ?? "http://localhost:8000";

/** One-line summary of a volunteer's chosen bureau roles / departments / duties. */
export function volunteerRoleSummary(m: {
  operations_bureau?: string[] | null;
  departments?: string[] | null;
  duties?: string[] | null;
}): string {
  const all = [
    ...(m.operations_bureau ?? []),
    ...(m.departments ?? []),
    ...(m.duties ?? []),
  ];
  return all.length > 0 ? all.join(", ") : "Committee volunteer";
}

/** Human registration IDs: ELC26-C-0421 (committee) / ELC26-P-0421 (participant). */
export function generateRegistrationId(kind: "committee" | "participant") {
  const prefix = kind === "committee" ? "ELC26-C" : "ELC26-P";
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}`;
}
