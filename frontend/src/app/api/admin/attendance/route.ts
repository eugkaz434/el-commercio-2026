import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { isLocalMode } from "@/lib/mode";
import { localMarkAttendance } from "@/lib/local-db";
import { createAdminClient } from "@/lib/supabase/admin";

/** Marks every event registration for a scanned ID as attended. Both modes. */
export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id: raw } = (await request.json()) as { id: string };
  const id = (raw ?? "").trim().toUpperCase();
  if (!/^ELC26-[CP]-\d{4}$/.test(id)) {
    return NextResponse.json({ error: "Invalid registration ID." }, { status: 400 });
  }

  if (isLocalMode()) {
    const result = await localMarkAttendance(id);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json(result);
  }

  const supabase = createAdminClient();
  const isCommittee = id.includes("-C-");
  const table = isCommittee ? "committee_members" : "participants";
  const fk = isCommittee ? "committee_member_id" : "participant_id";

  const { data: person } = await supabase
    .from(table)
    .select("id, name")
    .eq("registration_id", id)
    .maybeSingle();
  if (!person) {
    return NextResponse.json({ error: `${id} not found.` }, { status: 404 });
  }

  const { data: updated, error } = await supabase
    .from("event_registrations")
    .update({ attended: true, attended_at: new Date().toISOString() })
    .eq(fk, person.id)
    .select("id");
  if (error) {
    return NextResponse.json({ error: "Could not mark attendance." }, { status: 500 });
  }
  return NextResponse.json({ name: person.name, count: updated?.length ?? 0 });
}
