import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { committeeSchema } from "@/lib/validators";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  generateRegistrationId,
} from "@/lib/constants";
import { isLocalMode } from "@/lib/mode";
import { localCreateCommittee } from "@/lib/local-db";
import { saveLocalImage, extFromType } from "@/lib/local-db/storage";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = committeeSchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    gender: form.get("gender"),
    operations_bureau: JSON.parse((form.get("operations_bureau") as string) || "[]"),
    departments: JSON.parse((form.get("departments") as string) || "[]"),
    duties: JSON.parse((form.get("duties") as string) || "[]"),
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
  if (photo.type && !ACCEPTED_IMAGE_TYPES.includes(photo.type)) {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  }

  // Optional transparent PNG produced client-side by the bg-removal service.
  const processedPhoto = form.get("processed_photo");
  const hasProcessed =
    processedPhoto instanceof Blob &&
    processedPhoto.size > 0 &&
    processedPhoto.size <= MAX_UPLOAD_BYTES * 2;

  const data = parsed.data;

  // Local mode: save images to public/uploads and store in the JSON database.
  if (isLocalMode()) {
    const photoUrl = await saveLocalImage(
      "committee",
      photo,
      extFromType(photo.type || "image/jpeg")
    );
    let processedUrl: string | null = null;
    if (hasProcessed) {
      processedUrl = await saveLocalImage("committee", processedPhoto, "png");
    }
    const result = await localCreateCommittee({
      name: data.name,
      email: data.email,
      gender: data.gender,
      operations_bureau: data.operations_bureau,
      departments: data.departments,
      duties: data.duties,
      event_ids: data.event_ids,
      photo_url: photoUrl,
      processed_photo_url: processedUrl,
    });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json(result);
  }

  const supabase = createAdminClient();

  // Duplicate guard — one volunteer registration per email.
  const { data: existing } = await supabase
    .from("committee_members")
    .select("id")
    .eq("email", data.email)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "This email is already registered as a volunteer." },
      { status: 409 }
    );
  }

  // Upload the original to the `photos` bucket.
  const ext =
    photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
  const originalPath = `committee/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("photos")
    .upload(originalPath, photo, { contentType: photo.type || "image/jpeg" });
  if (uploadError) {
    return NextResponse.json(
      { error: "Photo upload failed. Try again." },
      { status: 500 }
    );
  }
  const photoUrl = supabase.storage
    .from("photos")
    .getPublicUrl(originalPath).data.publicUrl;

  // Upload the transparent PNG to the `processed` bucket (if we got one).
  let processedUrl: string | null = null;
  if (hasProcessed) {
    const processedPath = `committee/${crypto.randomUUID()}.png`;
    const { error: processedError } = await supabase.storage
      .from("processed")
      .upload(processedPath, processedPhoto, { contentType: "image/png" });
    if (!processedError) {
      processedUrl = supabase.storage
        .from("processed")
        .getPublicUrl(processedPath).data.publicUrl;
    }
  }

  // Insert the volunteer with a unique human registration ID (retry on collision).
  let member: { id: string; registration_id: string } | null = null;
  for (let attempt = 0; attempt < 5 && !member; attempt++) {
    const registrationId = generateRegistrationId("committee");
    const { data: inserted, error } = await supabase
      .from("committee_members")
      .insert({
        registration_id: registrationId,
        name: data.name,
        email: data.email,
        gender: data.gender,
        operations_bureau: data.operations_bureau,
        departments: data.departments,
        duties: data.duties,
        photo_url: photoUrl,
        processed_photo_url: processedUrl,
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

  // Make the transparent PNG show up in Admin → Images (single + ZIP download).
  if (processedUrl) {
    await supabase.from("processed_images").insert({
      file_name: `${data.name.replaceAll(" ", "-").toLowerCase()}-id-photo.png`,
      original_url: photoUrl,
      processed_url: processedUrl,
      source: "committee",
      committee_member_id: member.id,
    });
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
