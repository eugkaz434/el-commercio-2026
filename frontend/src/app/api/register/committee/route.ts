import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { committeeSchema } from "@/lib/validators";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  generateRegistrationId,
} from "@/lib/constants";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = committeeSchema.safeParse({
    name: form.get("name"),
    admission_number: form.get("admission_number"),
    department: form.get("department"),
    class: form.get("class"),
    email: form.get("email"),
    gender: form.get("gender"),
    event_ids: JSON.parse((form.get("event_ids") as string) || "[]"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const photo = form.get("photo");
  if (!(photo instanceof Blob) || photo.size === 0) {
    return NextResponse.json({ error: "Photo is required" }, { status: 400 });
  }
  if (photo.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Photo is over 5 MB" }, { status: 400 });
  }
  if (photo.type && ![...ACCEPTED_IMAGE_TYPES, "image/png"].includes(photo.type)) {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const data = parsed.data;

  // Duplicate guard — one committee registration per admission number.
  const { data: existing } = await supabase
    .from("committee_members")
    .select("id")
    .eq("admission_number", data.admission_number)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "This admission number is already registered." },
      { status: 409 }
    );
  }

  // Upload photo to the public `photos` bucket.
  const ext = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
  const path = `committee/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("photos")
    .upload(path, photo, { contentType: photo.type || "image/png" });
  if (uploadError) {
    return NextResponse.json(
      { error: "Photo upload failed. Try again." },
      { status: 500 }
    );
  }
  const photoUrl = supabase.storage.from("photos").getPublicUrl(path).data.publicUrl;

  // Insert member with a unique human registration ID (retry on collision).
  let member: { id: string; registration_id: string } | null = null;
  for (let attempt = 0; attempt < 5 && !member; attempt++) {
    const registrationId = generateRegistrationId("committee");
    const { data: inserted, error } = await supabase
      .from("committee_members")
      .insert({
        registration_id: registrationId,
        name: data.name,
        admission_number: data.admission_number,
        department: data.department,
        class: data.class,
        email: data.email,
        gender: data.gender,
        photo_url: photoUrl,
      })
      .select("id, registration_id")
      .single();
    if (!error && inserted) member = inserted;
    else if (error && !error.message.includes("registration_id")) {
      return NextResponse.json(
        { error: "Could not save registration. Try again." },
        { status: 500 }
      );
    }
  }
  if (!member) {
    return NextResponse.json(
      { error: "Could not allocate a registration ID. Try again." },
      { status: 500 }
    );
  }

  if (data.event_ids.length > 0) {
    await supabase.from("event_registrations").insert(
      data.event_ids.map((eventId) => ({
        event_id: eventId,
        participant_type: "committee",
        committee_member_id: member!.id,
      }))
    );
  }

  return NextResponse.json({
    registration_id: member.registration_id,
    id: member.id,
  });
}
