import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { isLocalMode } from "@/lib/mode";
import {
  localListParticipants,
  localUpdateParticipant,
  localDeleteParticipant,
} from "@/lib/local-db";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Participant } from "@/types/database";

/** Admin participant list + edits. Works in local and Supabase mode. */

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isLocalMode()) {
    return NextResponse.json({ rows: await localListParticipants() });
  }
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("participants")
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
    patch: Partial<Participant>;
  };
  if (isLocalMode()) {
    await localUpdateParticipant(id, patch);
    return NextResponse.json({ ok: true });
  }
  const supabase = createAdminClient();
  const { error } = await supabase.from("participants").update(patch).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = (await request.json()) as { id: string };
  if (isLocalMode()) {
    await localDeleteParticipant(id);
    return NextResponse.json({ ok: true });
  }
  const supabase = createAdminClient();
  const { error } = await supabase.from("participants").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
