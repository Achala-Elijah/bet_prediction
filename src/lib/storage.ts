import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const MAX_BYTES = 5 * 1024 * 1024;
const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const bucket = process.env.SUPABASE_STORAGE_BUCKET || "receipts";

function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export function validateReceiptFile(file: File): string | null {
  if (!file || file.size === 0) return "Please choose a receipt image.";
  if (!EXT_BY_MIME[file.type]) return "Receipt must be a JPG, PNG or WebP image.";
  if (file.size > MAX_BYTES) return "Receipt must be smaller than 5 MB.";
  return null;
}

/**
 * Persists a receipt and returns its locator.
 * - Supabase configured: uploads to the private `receipts` bucket, returns `sb:<key>`.
 * - Otherwise: writes to /public/uploads (local development only).
 */
export async function saveReceipt(file: File): Promise<string> {
  const invalid = validateReceiptFile(file);
  if (invalid) throw new Error(invalid);

  const ext = EXT_BY_MIME[file.type];
  const now = new Date();
  const folder = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const key = `${folder}/${randomUUID()}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const supabase = supabaseAdmin();
  if (supabase) {
    const { error } = await supabase.storage.from(bucket).upload(key, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw new Error(`Receipt upload failed: ${error.message}`);
    return `sb:${key}`;
  }

  const dir = path.join(process.cwd(), "public", "uploads", "receipts", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, key.split("/")[1]), bytes);
  return `/uploads/receipts/${key}`;
}

/** Best-effort removal of an uploaded receipt (e.g. when the payment could not be saved). */
export async function deleteReceipt(locator: string) {
  if (!locator.startsWith("sb:")) return;
  const supabase = supabaseAdmin();
  if (!supabase) return;
  await supabase.storage.from(bucket).remove([locator.slice(3)]);
}

/** Turns a stored locator into a URL a browser can load (signed for Supabase). */
export async function resolveReceiptUrl(locator: string): Promise<string | null> {
  if (!locator.startsWith("sb:")) return locator;
  const supabase = supabaseAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(locator.slice(3), 60 * 10);
  if (error) return null;
  return data.signedUrl;
}