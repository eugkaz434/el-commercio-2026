import { createServerSupabase } from "@/lib/supabase/server";
import type { SettingsKey, SettingsMap } from "@/types/database";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";

/**
 * Fetch one or more site_settings rows server-side, falling back to
 * DEFAULT_SETTINGS when the row is missing or Supabase is unreachable
 * (e.g. env vars not configured yet during local preview).
 */
export async function getSettings<K extends SettingsKey>(
  keys: K[]
): Promise<Pick<SettingsMap, K>> {
  const result = {} as Pick<SettingsMap, K>;
  for (const key of keys) {
    result[key] = DEFAULT_SETTINGS[key];
  }

  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", keys);

    for (const row of data ?? []) {
      const key = row.key as K;
      if (keys.includes(key) && row.value && typeof row.value === "object") {
        result[key] = { ...DEFAULT_SETTINGS[key], ...row.value };
      }
    }
  } catch {
    // Fall back silently to defaults — keeps the site usable pre-configuration.
  }

  return result;
}
