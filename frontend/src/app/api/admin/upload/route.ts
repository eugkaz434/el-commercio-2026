import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { isLocalMode } from "@/lib/mode";
import { saveLocalImage, extFromType } from "@/lib/local-db/storage";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";

/** Admin image upload → public URL. Works with the credential login (any mode). */
export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const form = await request.formData();
  const file = form.get("file");
  const folder = ((form.get("folder") as string) || "assets").replace(/[^a-z0-9/_-]/gi, "");
  if (!(file instanceof Blob) || file.size === 0) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES * 2) {
    return NextResponse.json({ error: "File too large" }, { status: 400 });
  }

  const ext = extFromType(file.type || "image/png");

  if (isLocalMode()) {
    const url = await saveLocalImage(folder, file, ext);
    return NextResponse.json({ url });
  }

  const supabase = createAdminClient();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("assets")
    .upload(path, file, { contentType: file.type || "image/png", upsert: true });
  if (error) {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
  const url = supabase.storage.from("assets").getPublicUrl(path).data.publicUrl;
  return NextResponse.json({ url });
}
