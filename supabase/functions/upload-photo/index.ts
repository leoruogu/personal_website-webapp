import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.91.0";
import { Image } from "https://deno.land/x/imagescript@1.2.15/mod.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const BUCKETS: Record<string, { original: string; thumb: string }> = {
  photos: { original: "photos-original", thumb: "photos-thumb" },
  fine_arts: { original: "fine-arts-original", thumb: "fine-arts-thumb" },
};

const ORIGINAL_MAX = 2000;
const ORIGINAL_QUALITY = 90;
const THUMB_MAX = 400;
const THUMB_QUALITY = 70;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const resizeToMax = (img: Image, maxSize: number) => {
  if (img.width <= maxSize && img.height <= maxSize) return img;
  const scale = maxSize / Math.max(img.width, img.height);
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  return img.resize(width, height);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return new Response("Missing auth token.", { status: 401, headers: corsHeaders });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: authHeader } },
  });

  const token = authHeader.replace("Bearer ", "");
  const { data: userData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !userData?.user) {
    return new Response("Unauthorized.", { status: 401, headers: corsHeaders });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  const table = String(formData.get("table") || "");
  if (!file || !(file instanceof File)) {
    return new Response("Missing file.", { status: 400, headers: corsHeaders });
  }
  if (!BUCKETS[table]) {
    return new Response("Invalid table.", { status: 400, headers: corsHeaders });
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const decoded = await Image.decode(buffer);
  const originalImage = resizeToMax(decoded, ORIGINAL_MAX);
  const thumbImage = resizeToMax(decoded, THUMB_MAX);

  const originalBytes = await originalImage.encodeJPEG(ORIGINAL_QUALITY);
  const thumbBytes = await thumbImage.encodeJPEG(THUMB_QUALITY);

  const id = crypto.randomUUID();
  const originalPath = `originals/${id}.jpg`;
  const thumbPath = `thumbs/${id}.jpg`;
  const buckets = BUCKETS[table];

  const { error: originalError } = await supabase.storage
    .from(buckets.original)
    .upload(originalPath, originalBytes, { contentType: "image/jpeg", upsert: false });
  if (originalError) {
    return new Response(originalError.message, { status: 500, headers: corsHeaders });
  }

  const { error: thumbError } = await supabase.storage
    .from(buckets.thumb)
    .upload(thumbPath, thumbBytes, { contentType: "image/jpeg", upsert: false });
  if (thumbError) {
    return new Response(thumbError.message, { status: 500, headers: corsHeaders });
  }

  const { data: originalUrl } = supabase.storage.from(buckets.original).getPublicUrl(originalPath);
  const { data: thumbUrl } = supabase.storage.from(buckets.thumb).getPublicUrl(thumbPath);

  const payload = {
    imageUrl: originalUrl.publicUrl,
    thumbnailUrl: thumbUrl.publicUrl,
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
});
