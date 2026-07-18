/**
 * True once real Supabase credentials are present in the environment.
 * While unconfigured, /admin runs in read-only preview mode (no login,
 * no data) so the UI can be reviewed before setup. Adding real keys
 * disables preview automatically.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  return (
    url.startsWith("https://") &&
    !url.includes("YOUR-PROJECT") &&
    key.length > 0 &&
    key !== "your-anon-key"
  );
}
