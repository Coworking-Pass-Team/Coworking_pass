import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Unsplash photos the platform no longer shows, each mapped to the photo of an empty venue that replaces it.
 * The retired ones showed people, women among them, which the owners asked to keep off the platform.
 */
export const RETIRED_STOCK_PHOTOS: Readonly<Record<string, string>> = {
  "photo-1527192491265-7e15c55b1ed2": "photo-1631193816258-28b44b21e78b", // busy coworking floor -> empty open-plan office
  "photo-1576091160550-2173dba999ef": "photo-1774953037913-af0cf688491a", // hands on a laptop -> office lounge
  "photo-1504384308090-c894fdcc538d": "photo-1516258432871-b924b9b34d03", // crowded office -> empty loft workspace
  "photo-1517457373958-b7bdd4587205": "photo-1788663083611-4dc52700e669", // crowded event -> hall with long tables
  "photo-1505373877841-8d25f7d46678": "photo-1724315069759-3bac28f679f6", // talk with an audience -> empty lecture hall
  "photo-1524178232363-1fb2b075b655": "photo-1795874057457-910be23277c1", // seminar audience -> empty training room
  "photo-1475721027785-f74eccf877e2": "photo-1771911654347-b1b506fa40f3", // microphone and crowd -> empty auditorium
  "photo-1516450360452-9312f5e86fc7": "photo-1781788990982-7d635339675a", // concert crowd -> empty theatre
  "photo-1517048676732-d65bc937f952": "photo-1766476210492-824c8a4b79b2", // people at a table -> empty workshop room
};

/**
 * Swaps retired stock photos in the venues' image lists for their replacements, keeping each URL's size options.
 * Only the seeded Unsplash URLs match, so photos a partner uploaded are never touched, and once no venue holds a
 * retired photo the statement changes nothing.
 */
export async function replaceRetiredStockPhotos(): Promise<string[]> {
  const pairs = Object.entries(RETIRED_STOCK_PHOTOS);
  let swapped = Prisma.sql`t.url`;
  for (const [retired, replacement] of pairs) swapped = Prisma.sql`replace(${swapped}, ${retired}, ${replacement})`;
  const changed = await prisma.$executeRaw(Prisma.sql`
    UPDATE "Workspace" AS w SET "images" = (
      SELECT array_agg(${swapped} ORDER BY t.ord) FROM unnest(w."images") WITH ORDINALITY AS t(url, ord)
    )
    WHERE array_to_string(w."images", ' ') ~ ${pairs.map(([retired]) => retired).join("|")}`);
  return changed > 0 ? [`Replaced retired stock photos on ${changed} venues`] : [];
}
