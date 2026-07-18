export const SITE_NAME = "EL COMMERCIO 2026";
export const SCHOOL_NAME = "Chavara Public School, Pala";

export const DEPARTMENTS = [
  "Commerce",
  "Computer Science",
  "Humanities",
  "Science",
] as const;

export const CLASSES = [
  "XI A", "XI B", "XI C", "XI D",
  "XII A", "XII B", "XII C", "XII D",
] as const;

export const COMMITTEES = [
  "Registration",
  "Stage & Events",
  "Hospitality",
  "Media & Design",
  "Finance",
  "Discipline",
  "Food & Refreshments",
  "Technical",
] as const;

export const EVENT_CATEGORIES = [
  "Management",
  "Finance",
  "Marketing",
  "Entrepreneurship",
  "Creative",
  "General",
  "Fun",
] as const;

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal", "Delhi", "Puducherry", "Other",
] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const BG_REMOVAL_API_URL =
  process.env.NEXT_PUBLIC_BG_REMOVAL_API_URL ?? "http://localhost:8000";

/** Human registration IDs: ELC26-C-0421 (committee) / ELC26-P-0421 (participant). */
export function generateRegistrationId(kind: "committee" | "participant") {
  const prefix = kind === "committee" ? "ELC26-C" : "ELC26-P";
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}`;
}
