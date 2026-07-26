import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isLocalMode } from "@/lib/mode";
import { localVerify } from "@/lib/local-db";
import { volunteerRoleSummary } from "@/lib/constants";

/**
 * Public registration lookup by human ID (ELC26-C-xxxx / ELC26-P-xxxx).
 * Returns only what a gate volunteer needs — no emails or phone numbers.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") ?? "").trim().toUpperCase();

  if (!/^ELC26-[CP]-\d{4}$/.test(id)) {
    return NextResponse.json(
      { valid: false, error: "Not a valid EL COMMERCIO registration ID." },
      { status: 400 }
    );
  }

  if (isLocalMode()) {
    const result = await localVerify(id);
    return NextResponse.json(result, { status: result.valid ? 200 : 404 });
  }

  const supabase = createAdminClient();
  const isCommittee = id.includes("-C-");

  if (isCommittee) {
    const { data } = await supabase
      .from("committee_members")
      .select("name, operations_bureau, departments, duties, status, registration_id, id")
      .eq("registration_id", id)
      .maybeSingle();
    if (!data) {
      return NextResponse.json({ valid: false, error: "Registration not found." }, { status: 404 });
    }
    const { data: regs } = await supabase
      .from("event_registrations")
      .select("attended, events(title)")
      .eq("committee_member_id", data.id);
    return NextResponse.json({
      valid: true,
      type: "committee",
      registration_id: data.registration_id,
      name: data.name,
      detail: volunteerRoleSummary(data),
      status: data.status,
      events: (regs ?? []).map((r) => ({
        title: (r.events as unknown as { title: string })?.title ?? "",
        attended: r.attended,
      })),
    });
  }

  const { data } = await supabase
    .from("participants")
    .select("name, school, payment_status, registration_id, id")
    .eq("registration_id", id)
    .maybeSingle();
  if (!data) {
    return NextResponse.json({ valid: false, error: "Registration not found." }, { status: 404 });
  }
  const { data: regs } = await supabase
    .from("event_registrations")
    .select("attended, events(title)")
    .eq("participant_id", data.id);
  return NextResponse.json({
    valid: true,
    type: "participant",
    registration_id: data.registration_id,
    name: data.name,
    detail: data.school,
    status: data.payment_status,
    events: (regs ?? []).map((r) => ({
      title: (r.events as unknown as { title: string })?.title ?? "",
      attended: r.attended,
    })),
  });
}
