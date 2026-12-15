import type { Where } from "payload";
import { getPayloadClient } from "@/lib/payload/get-payload";
import { mapPayloadMedia } from "./map-article";
import type { PublicReel } from "./query-homepage";

const PAGE_SIZE = 48;

function mapReelDoc(doc: Record<string, unknown>): PublicReel {
  const thumbRaw = doc.thumbnail;
  const thumbnail =
    thumbRaw && typeof thumbRaw === "object"
      ? mapPayloadMedia(thumbRaw as never)
      : undefined;
  return {
    id: String(doc.id),
    title: String(doc.title ?? ""),
    label: String(doc.label ?? ""),
    platform: String(doc.platform ?? ""),
    externalUrl: String(doc.externalUrl ?? ""),
    thumbnail,
  };
}

export type ReelPlatform = "instagram" | "tiktok" | "youtube";

export type PublicReelsPage = {
  docs: PublicReel[];
  totalDocs: number;
  totalPages: number;
  page: number;
  platform: ReelPlatform | undefined;
};

/**
 * Public reels feed — powers `/categories/videos`. Reels marked
 * `published=false` are hidden (matches the collection's read access) and
 * `sortOrder` DESC lets editors pin latest at the top.
 *
 * Pass `platform` to restrict to a single platform (URL-driven filter).
 */
export async function getPublishedReels(
  page = 1,
  platform?: ReelPlatform
): Promise<PublicReelsPage> {
  const payload = await getPayloadClient();
  const safePage = Math.max(1, page);
  const where: Where = platform
    ? { and: [{ published: { equals: true } }, { platform: { equals: platform } }] }
    : { published: { equals: true } };
  try {
    const result = await payload.find({
      collection: "reels",
      where,
      sort: ["-sortOrder", "-updatedAt"],
      limit: PAGE_SIZE,
      page: safePage,
      depth: 1,
    });
    return {
      docs: result.docs.map((doc) =>
        mapReelDoc(doc as unknown as Record<string, unknown>)
      ),
      totalDocs: result.totalDocs,
      totalPages: result.totalPages,
      page: result.page ?? safePage,
      platform,
    };
  } catch (err) {
    console.warn("[reels] getPublishedReels failed:", err);
    return { docs: [], totalDocs: 0, totalPages: 0, page: safePage, platform };
  }
}
