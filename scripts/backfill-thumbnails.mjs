import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const table = process.argv[2] || "photos";
if (!["photos", "fine_arts"].includes(table)) {
  console.error("Usage: node scripts/backfill-thumbnails.mjs [photos|fine_arts]");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

const MAX_SIZE = 480;
const QUALITY = 70;
const BATCH_SIZE = 20;

const toDataUrl = (buffer, mime = "image/jpeg") =>
  `data:${mime};base64,${buffer.toString("base64")}`;

const fetchImage = async (url) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Fetch failed (${res.status}) for ${url}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

const createThumbnail = async (buffer) =>
  sharp(buffer)
    .resize({ width: MAX_SIZE, height: MAX_SIZE, fit: "inside" })
    .jpeg({ quality: QUALITY })
    .toBuffer();

const main = async () => {
  let processed = 0;
  for (;;) {
    const { data, error } = await supabase
      .from(table)
      .select("id,image_url,thumbnail_url")
      .is("thumbnail_url", null)
      .limit(BATCH_SIZE);

    if (error) {
      throw error;
    }
    if (!data || data.length === 0) {
      break;
    }

    for (const row of data) {
      if (!row?.image_url) {
        continue;
      }
      let sourceBuffer;
      if (String(row.image_url).startsWith("data:")) {
        const base64 = String(row.image_url).split(",")[1] || "";
        sourceBuffer = Buffer.from(base64, "base64");
      } else {
        sourceBuffer = await fetchImage(row.image_url);
      }
      const thumb = await createThumbnail(sourceBuffer);
      const thumbDataUrl = toDataUrl(thumb);
      const { error: updateError } = await supabase
        .from(table)
        .update({ thumbnail_url: thumbDataUrl })
        .eq("id", row.id);
      if (updateError) {
        throw updateError;
      }
      processed += 1;
      if (processed % 10 === 0) {
        console.log(`Processed ${processed}...`);
      }
    }
  }
  console.log(`Done. Updated ${processed} rows in ${table}.`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
