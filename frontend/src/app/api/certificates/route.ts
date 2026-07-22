import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isLocalMode } from "@/lib/mode";
import { localCertificate } from "@/lib/local-db";

/**
 * Certificate eligibility lookup. Participation certificates require a
 * verified/approved registration; winner certificates come from results
 * entered by admins. Each generated certificate is recorded.
 */
export async function POST(request: Request) {
  let body: { registration_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const id = (body.registration_id ?? "").trim().toUpperCase();
  if (!/^ELC26-[CP]-\d{4}$/.test(id)) {
    return NextResponse.json(
      { error: "Enter a valid registration ID (e.g. ELC26-P-1234)." },
      { status: 400 }
    );
  }

  if (isLocalMode()) {
    const result = await localCertificate(id);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  }

  const supabase = createAdminClient();
  const isCommittee = id.includes("-C-");

  let name: string, detail: string, eligible: boolean;
  let regFilter: { column: string; value: string };

  if (isCommittee) {
    const { data } = await supabase
      .from("committee_members")
      .select("id, name, duty, status")
      .eq("registration_id", id)
      .maybeSingle();
    if (!data) {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }
    name = data.name;
    detail = "Committee Volunteer · Chavara Public School, Pala";
    eligible = data.status === "approved";
    regFilter = { column: "committee_member_id", value: data.id };
  } else {
    const { data } = await supabase
      .from("participants")
      .select("id, name, school, payment_status")
      .eq("registration_id", id)
      .maybeSingle();
    if (!data) {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }
    name = data.name;
    detail = data.school;
    eligible = data.payment_status === "verified";
    regFilter = { column: "participant_id", value: data.id };
  }

  if (!eligible) {
    return NextResponse.json(
      {
        error: isCommittee
          ? "Certificates unlock once your committee registration is approved."
          : "Certificates unlock once your payment is verified by the team.",
      },
      { status: 403 }
    );
  }

  const { data: regs } = await supabase
    .from("event_registrations")
    .select("events(title)")
    .eq(regFilter.column, regFilter.value);

  const events = (regs ?? [])
    .map((r) => (r.events as unknown as { title: string })?.title)
    .filter(Boolean);

  if (events.length === 0) {
    return NextResponse.json(
      { error: "No event registrations found for this ID." },
      { status: 404 }
    );
  }

  // Record issuance (idempotent enough for a fest: one row per generate click).
  await supabase.from("certificates").insert(
    events.map((eventTitle) => ({
      registration_id: id,
      participant_name: name,
      event_title: eventTitle,
      cert_type: "participation",
    }))
  );

  return NextResponse.json({ registration_id: id, name, detail, events });
}
