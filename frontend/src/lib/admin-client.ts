/** Client helpers for admin writes that go through service-role API routes
 *  (so they work with the credential login, which has no Supabase session). */

type Table = "sponsors" | "gallery_images" | "announcements" | "events" | "results";

export async function adminRecord(
  table: Table,
  action: "insert" | "update" | "delete",
  payload: { data?: Record<string, unknown>; id?: string }
): Promise<void> {
  const res = await fetch("/api/admin/records", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ table, action, ...payload }),
  });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error ?? "Request failed");
  }
}

export async function adminUpload(file: File | Blob, folder: string): Promise<string> {
  const form = new FormData();
  form.append("file", file, file instanceof File ? file.name : "upload.png");
  form.append("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  if (!res.ok) throw new Error("Upload failed");
  const json = await res.json();
  return json.url as string;
}
