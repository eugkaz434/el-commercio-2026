/**
 * The app runs against Supabase in production. When Supabase isn't configured
 * (placeholder env values), it falls back to a self-contained LOCAL MODE that
 * stores data in a JSON file + local image folder on this machine — so the
 * whole site works for testing with zero external setup.
 *
 * Safe to call on both server and client (reads a public env var).
 */
export function isLocalMode(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return !url.startsWith("https://") || url.includes("YOUR-PROJECT");
}
