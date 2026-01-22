import { supabase } from "./supabase";

export async function signedUrl(bucket: "photos" | "fine_arts", path: string, expires = 3600) {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expires);
  if (error) throw error;
  return data.signedUrl;
}
