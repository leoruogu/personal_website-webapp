import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const table = process.argv[2];
if (!["photos", "fine_arts"].includes(table)) {
  console.error("Usage: node scripts/migrate_images.mjs [photos|fine_arts]");
  process.exit(1);
}

const BUCKETS = {
  photos: {
    original: "photos-original",
    thumb: "photos-thumb",
  },
  fine_arts: {
    original: "fine-arts-original",
    thumb: "fine-arts-thumb",
  },
};

const ORIGINAL_QUALITY = 90;
const THUMB_QUALITY = 70;
const THUMB_MAX = 400;
const BATCH_SIZE = 1;
const SELECT_RETRIES = 5;
const RETRY_DELAY_MS = 2000;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const parseDataUrl = (dataUrl) => {
  const match = /^data:(.+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mime: match[1], base64: match[2] };
};

const toPublicUrl = (bucket, path) => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

const migrateRow = async (row) => {
  const parsed = parseDataUrl(row.image_url || "");
  if (!parsed) {
    return { id: row.id, skipped: true, reason: "image_url is not base64" };
  }

  const source = Buffer.from(parsed.base64, "base64");
  const original = await sharp(source).jpeg({ quality: ORIGINAL_QUALITY }).toBuffer();
  const thumb = await sharp(source)
    .resize({ width: THUMB_MAX, height: THUMB_MAX, fit: "inside" })
    .jpeg({ quality: THUMB_QUALITY })
    .toBuffer();

  const { original: originalBucket, thumb: thumbBucket } = BUCKETS[table];
  const originalPath = `${row.id}.jpg`;
  const thumbPath = `${row.id}.jpg`;

  const { error: originalError } = await supabase.storage
    .from(originalBucket)
    .upload(originalPath, original, { contentType: "image/jpeg", upsert: true });
  if (originalError) throw originalError;

  const { error: thumbError } = await supabase.storage
    .from(thumbBucket)
    .upload(thumbPath, thumb, { contentType: "image/jpeg", upsert: true });
  if (thumbError) throw thumbError;

  const imageUrl = toPublicUrl(originalBucket, originalPath);
  const thumbnailUrl = toPublicUrl(thumbBucket, thumbPath);

  const { error: updateError } = await supabase
    .from(table)
    .update({ image_url: imageUrl, thumbnail_url: thumbnailUrl })
    .eq("id", row.id);
  if (updateError) throw updateError;

  return { id: row.id, skipped: false };
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchBatch = async (lastId) => {
  let attempt = 0;
  for (;;) {
    try {
      let query = supabase
        .from(table)
        .select("id,image_url")
        .like("image_url", "data:%")
        .order("id", { ascending: true })
        .limit(BATCH_SIZE);
      if (lastId) {
        query = query.gt("id", lastId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    } catch (err) {
      const message = err?.message ?? String(err);
      if (attempt >= SELECT_RETRIES) {
        throw err;
      }
      if (!message.includes("statement timeout")) {
        throw err;
      }
      attempt += 1;
      await sleep(RETRY_DELAY_MS * attempt);
    }
  }
};

const main = async () => {
  let lastId = null;
  let processed = 0;
  let skipped = 0;
  let failed = 0;

  for (;;) {
    const data = await fetchBatch(lastId);
    if (data.length === 0) break;

    for (const row of data) {
      lastId = row.id;
      try {
        const result = await migrateRow(row);
        if (result.skipped) {
          skipped += 1;
        } else {
          processed += 1;
        }
      } catch (err) {
        failed += 1;
        console.error(`Failed ${row.id}:`, err?.message ?? String(err));
      }
    }

    console.log(
      `Progress: processed=${processed} skipped=${skipped} failed=${failed} lastId=${lastId}`
    );
  }

  console.log(`Done. processed=${processed} skipped=${skipped} failed=${failed}`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
