import type { SupabaseClient } from "@supabase/supabase-js";

declare global {
  interface ImportMetaEnv {
    readonly VITE_SUPABASE_URL?: string;
    readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
    readonly VITE_SUPABASE_ANON_KEY?: string;
  }
}

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, "");
export const SUPABASE_PUBLISHABLE_KEY = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
export const SITE_IMAGES_BUCKET = "site-images";
export const IMAGE_PLACEHOLDER = "/images/image-placeholder.svg";
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
] as const;

export function siteImagePath(slotKey: string) {
  return `slots/${slotKey}`;
}

export function buildPublicStorageUrl(
  baseUrl: string | undefined,
  bucket: string,
  path: string,
  version?: string | number,
) {
  if (!baseUrl) return IMAGE_PLACEHOLDER;
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const url = `${baseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/${encodedPath}`;
  return version ? `${url}?v=${encodeURIComponent(String(version))}` : url;
}

export function publicStorageUrl(path: string, version?: string | number) {
  return buildPublicStorageUrl(SUPABASE_URL, SITE_IMAGES_BUCKET, path, version);
}

export function siteImageUrl(slotKey: string, version?: string | number) {
  return publicStorageUrl(siteImagePath(slotKey), version);
}

let clientPromise: Promise<SupabaseClient> | undefined;

export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return null;
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        autoRefreshToken: typeof window !== "undefined",
        detectSessionInUrl: true,
        persistSession: typeof window !== "undefined",
      },
    }),
  );
  return clientPromise;
}

export async function requireSupabaseClient(): Promise<SupabaseClient> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then restart the site.",
    );
  }
  return supabase;
}

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Choose a JPG, PNG, WebP, AVIF or GIF image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "That image is larger than 10 MB. Compress it and try again.";
  }
  return null;
}

export async function uploadImageToStorage(path: string, file: File) {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const supabase = await requireSupabaseClient();
  const { error } = await supabase.storage.from(SITE_IMAGES_BUCKET).upload(path, file, {
    cacheControl: "60",
    contentType: file.type,
    upsert: true,
  });
  if (error) throw new Error(error.message);

  return publicStorageUrl(path, Date.now());
}

export async function removeImageFromStorage(path: string) {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.storage.from(SITE_IMAGES_BUCKET).remove([path]);
  if (error) throw new Error(error.message);
}

export function safeUploadFilename(filename: string) {
  const cleaned = filename
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/-+\./g, ".")
    .replace(/^-+|-+$/g, "");
  return cleaned || "image";
}
