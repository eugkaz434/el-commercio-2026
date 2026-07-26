import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { isLocalMode } from "@/lib/mode";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Generic admin CRUD for content tables, so the content managers work with the
 * credential login (which has no Supabase session for RLS). Whitelisted tables
 * only. Works in Supabase mode; local mode is UI-testing only.
 */
const ALLOWED = new Set([
  "sponsors",
  "gallery_images",
  "announcements",
  "events",
  "results",
]);

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as {
    table: string;
    action: "insert" | "update" | "delete";
    data?: Record<string, unknown>;
    id?: string;
  };
  if (!ALLOWED.has(body.table)) {
    return NextResponse.json({ error: "Table not allowed" }, { status: 400 });
  }
  if (isLocalMode()) {
    return NextResponse.json({ ok: true, local: true });
  }

  const supabase = createAdminClient();
  let error = null;
  if (body.action === "insert") {
    ({ error } = await supabase.from(body.table).insert(body.data ?? {}));
  } else if (body.action === "update") {
    ({ error } = await supabase
      .from(body.table)
      .update(body.data ?? {})
      .eq("id", body.id ?? ""));
  } else if (body.action === "delete") {
    ({ error } = await supabase.from(body.table).delete().eq("id", body.id ?? ""));
  } else {
    return NextResponse.json({ error: "Bad action" }, { status: 400 });
  }
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
