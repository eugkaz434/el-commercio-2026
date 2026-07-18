import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { participantSchema } from "@/lib/validators";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  generateRegistrationId,
} from "@/lib/constants";
import { isLocalMode } from "@/lib/mode";
import { localCreateParticipant } from "@/lib/local-db";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = participantSchema.safeParse({
    name: form.get("name"),
    school: form.get("school"),
    email: form.get("email"),
    gender: form.get("gender"),
    event_ids: JSON.parse((form.get("event_ids") as string) || "[]"),
    upi_reference: form.get("upi_reference"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Local mode: store in the on-disk JSON database, no Supabase needed.
  if (isLocalMode()) {
    const result = await localCreateParticipant({
      name: data.name,
      school: data.school,
      email: data.email,
      gender: data.gender,
      event_ids: data.event_ids,
      upi_reference: data.upi_reference ?? undefined,
    });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json(result);
  }

  const supabase = createAdminClient();

  // Duplicate guard — same email registering twice.
  const { data: existing } = await supabase
    .from("participants")
    .select("id")
    .eq("email", data.email)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "This email is already registered. Contact the team to modify your events." },
      { status: 409 }
    );
  }

  // Total fee from the source of truth (event rows), not the client.
  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("id, registration_fee")
    .in("id", data.event_ids);
  if (eventsError || !events || events.length === 0) {
    return NextResponse.json({ error: "Selected events not found" }, { status: 400 });
  }
  const total = events.reduce((sum, e) => sum + Number(e.registration_fee), 0);

  // Optional payment screenshot upload.
  let screenshotUrl: string | null = null;
  const screenshot = form.get("screenshot");
  if (screenshot instanceof Blob && screenshot.size > 0) {
    if (screenshot.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Screenshot is over 5 MB" }, { status: 400 });
    }
    if (screenshot.type && !ACCEPTED_IMAGE_TYPES.includes(screenshot.type)) {
      return NextResponse.json({ error: "Unsupported screenshot type" }, { status: 400 });
    }
    const ext = screenshot.type === "image/png" ? "png" : screenshot.type === "image/webp" ? "webp" : "jpg";
    const path = `screenshots/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("payments")
      .upload(path, screenshot, { contentType: screenshot.type || "image/jpeg" });
    if (!uploadError) {
      screenshotUrl = supabase.storage.from("payments").getPublicUrl(path).data.publicUrl;
    }
  }

  // Insert participant with unique human registration ID (retry on collision).
  let participant: { id: string; registration_id: string } | null = null;
  for (let attempt = 0; attempt < 5 && !participant; attempt++) {
    const registrationId = generateRegistrationId("participant");
    const { data: inserted, error } = await supabase
      .from("participants")
      .insert({
        registration_id: registrationId,
        name: data.name,
        school: data.school,
        email: data.email,
        gender: data.gender,
        payment_status: total > 0 ? "pending" : "verified",
      })
      .select("id, registration_id")
      .single();
    if (!error && inserted) participant = inserted;
    else if (error && !error.message.includes("registration_id")) {
      return NextResponse.json(
        { error: "Could not save registration. Try again." },
        { status: 500 }
      );
    }
  }
  if (!participant) {
    return NextResponse.json(
      { error: "Could not allocate a registration ID. Try again." },
      { status: 500 }
    );
  }

  await supabase.from("event_registrations").insert(
    data.event_ids.map((eventId) => ({
      event_id: eventId,
      participant_type: "participant",
      participant_id: participant!.id,
    }))
  );

  if (total > 0) {
    await supabase.from("payments").insert({
      participant_id: participant.id,
      amount: total,
      upi_reference: data.upi_reference || null,
      screenshot_url: screenshotUrl,
      status: "pending",
    });
  }

  return NextResponse.json({
    registration_id: participant.registration_id,
    id: participant.id,
    amount: total,
  });
}
