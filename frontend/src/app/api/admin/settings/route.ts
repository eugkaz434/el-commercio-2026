import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { isLocalMode } from "@/lib/mode";
import { createAdminClient } from "@/lib/supabase/admin";

/** Upsert a site_settings row. Works with the credential login (any mode). */
export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { key, value } = (await request.json()) as { key: string; value: unknown };
  if (!key) return NextResponse.json({ error: "Missing key" }, { status: 400 });

  if (isLocalMode()) {
    // Local mode is for UI testing; settings persistence is Supabase-only.
    return NextResponse.json({ ok: true, local: true });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
