import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { isLocalMode } from "@/lib/mode";
import { localListCommittee, localUpdateCommittee } from "@/lib/local-db";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CommitteeMember } from "@/types/database";

/** Admin committee list + status/committee edits. Works in both modes. */

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isLocalMode()) {
    return NextResponse.json({ rows: await localListCommittee() });
  }
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("committee_members")
    .select("*, event_registrations(events(title))")
    .order("created_at", { ascending: false });
  return NextResponse.json({ rows: data ?? [] });
}

export async function PATCH(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, patch } = (await request.json()) as {
    id: string;
    patch: Partial<CommitteeMember>;
  };
  if (isLocalMode()) {
    await localUpdateCommittee(id, patch);
    return NextResponse.json({ ok: true });
  }
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("committee_members")
    .update(patch)
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
