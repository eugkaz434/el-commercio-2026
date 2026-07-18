import { cookies } from "next/headers";

/**
 * Minimal local-mode admin auth. A signed-ish cookie is set on successful
 * login with the local credentials. This exists ONLY when Supabase is not
 * configured — production uses real Supabase auth.
 */

export const LOCAL_ADMIN_COOKIE = "elc_local_admin";

export function localAdminEmail(): string {
  return process.env.LOCAL_ADMIN_EMAIL ?? "admin@local";
}

export function localAdminPassword(): string {
  return process.env.LOCAL_ADMIN_PASSWORD ?? "admin123";
}

/** Constant cookie token derived from the configured password. */
export function localAdminToken(): string {
  return Buffer.from(`${localAdminEmail()}:${localAdminPassword()}`).toString(
    "base64url"
  );
}

export function checkLocalCredentials(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === localAdminEmail().toLowerCase() &&
    password === localAdminPassword()
  );
}

/** True if the current request carries a valid local admin cookie. */
export async function hasLocalAdminSession(): Promise<boolean> {
  const store = await cookies();
  return store.get(LOCAL_ADMIN_COOKIE)?.value === localAdminToken();
}
