import { promises as fs } from "fs";
import path from "path";

/**
 * Saves an uploaded image to frontend/public/uploads/<folder>/ and returns the
 * public URL (served by Next at /uploads/...). Local-mode replacement for
 * Supabase Storage.
 */
export async function saveLocalImage(
  folder: string,
  blob: Blob,
  ext = "png"
): Promise<string> {
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await fs.mkdir(dir, { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await blob.arrayBuffer());
  await fs.writeFile(path.join(dir, name), buffer);
  return `/uploads/${folder}/${name}`;
}

export function extFromType(type: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}
