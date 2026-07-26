/**
 * Simple username/password admin login that works in every mode (local test
 * mode AND production), independent of Supabase Auth. Credentials come from
 * env vars with sensible defaults so the login works out of the box.
 *
 * The cookie token is base64 of "user:pass" — edge-runtime safe (uses btoa,
 * available in middleware and route handlers). httpOnly so it isn't readable
 * by page scripts. Change ADMIN_USER / ADMIN_PASS in Vercel to rotate it.
 */

export const ADMIN_COOKIE = "elc_admin";

export function adminUsername(): string {
  return process.env.ADMIN_USER ?? "eugeneking";
}

export function adminPassword(): string {
  return process.env.ADMIN_PASS ?? "123eugene456";
}

/** Deterministic session token derived from the credentials. */
export function adminToken(): string {
  return btoa(`${adminUsername()}:${adminPassword()}`);
}

export function checkAdminCredentials(user: string, pass: string): boolean {
  return user.trim() === adminUsername() && pass === adminPassword();
}
