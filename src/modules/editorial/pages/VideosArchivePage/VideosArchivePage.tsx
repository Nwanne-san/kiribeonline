"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Link from "next/link";
import type { ReelPlatform } from "@/lib/content/query-reels";
import type { PublicReel } from "@/lib/content/query-homepage";
import { CategoryHero } from "@/modules/editorial/components/CategoryHero";
import { useReelModal } from "@/modules/editorial/hooks/useReelModal";
import { VideoModal } from "@/modules/editorial/components/VideoModal";
import { VideoReelCard } from "@/modules/editorial/components/VideoReelCard";
import { EmptyState } from "@/modules/shared/components/feedback";
import { EditorialContainer, KiribeTypography } from "@/modules/shared/components/ui";
import { CATEGORY_COLORS } from "@/theme/category-colors";

type VideosArchivePageProps = {
  reels: PublicReel[];
  totalDocs: number;
  totalPages: number;
  currentPage: number;
  activePlatform?: ReelPlatform;
};

type FilterOption = { label: string; value: ReelPlatform | undefined };

const PLATFORM_FILTERS: FilterOption[] = [
  { label: "All", value: undefined },
  { label: "Instagram", value: "instagram" },
  { label: "TikTok", value: "tiktok" },
  { label: "YouTube", value: "youtube" },
];

const ACCENT = CATEGORY_COLORS.videos?.bg ?? "#6B1D2A";

/**
 * `/categories/videos` renders reels (the video content type), not articles.
 * Special-cased in `src/app/(site)/categories/[slug]/page.tsx` — the generic
 * archive expects articles-tagged-with-category, which was always empty for
 * Videos because reels live in a separate collection.
 */
export function VideosArchivePage({ reels, totalDocs, totalPages, currentPage, activePlatform }: VideosArchivePageProps) {
  // URL-driven (`?modal=video&reel=<id>`) so an open video is linkable and
  // closes with the browser Back button.
  const { activeReel, open: openReel, close: closeReel } = useReelModal(reels);

  return (
    <Box sx={{ pb: 10 }}>
      <CategoryHero
        title="Videos"
        description="Short-form reels, interviews, and visual features from Kiribé — pulled directly from our socials."
        accentColor={ACCENT}
        accentLabel="Videos"
        kicker="Kiribé Video Desk"
      />

      <EditorialContainer sx={{ py: { xs: 6, md: 8 } }}>
        {/* Section header */}
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          <KiribeTypography
            variant="h3"
            sx={{
              color: "primary.main",
              fontSize: { xs: "1.25rem", md: "1.5rem" },
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            {activePlatform
              ? PLATFORM_FILTERS.find((f) => f.value === activePlatform)?.label ?? "Videos"
              : "All Videos"}
          </KiribeTypography>
          <Box sx={{ mt: 1, width: 32, height: 2, bgcolor: "secondary.main" }} />
          <KiribeTypography sx={{ mt: 1.5, fontSize: "0.875rem", color: "#6A7282" }}>
            {totalDocs} {totalDocs === 1 ? "video" : "videos"}
            {totalPages > 1 && ` · page ${currentPage} of ${totalPages}`}
          </KiribeTypography>
        </Box>

        {/* Platform filter — always visible so users can escape an empty filter */}
        <Box
          sx={{
            mb: { xs: 4, md: 5 },
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          {PLATFORM_FILTERS.map((filter) => {
            const isActive = filter.value === activePlatform;
            const href = filter.value ? `?platform=${filter.value}` : "?";
            return (
              <Link
                key={filter.label}
                href={href}
                className={[
                  "inline-flex items-center rounded-none border px-4 py-1.5 text-xs font-semibold uppercase tracking-widest transition-colors",
                  isActive
                    ? "border-burgundy bg-burgundy text-white"
                    : "border-border-soft bg-transparent text-ink-secondary hover:border-burgundy hover:text-burgundy",
                ].join(" ")}
              >
                {filter.label}
              </Link>
            );
          })}
        </Box>

        {reels.length === 0 ? (
          <EmptyState
            title={activePlatform ? `No ${PLATFORM_FILTERS.find((f) => f.value === activePlatform)?.label ?? ""} videos yet` : "No videos yet"}
            description={activePlatform ? "Nothing published on this platform yet. Try another filter." : "We publish new reels and shorts here. Check back soon."}
          />
        ) : (
          <>
            <Grid container spacing={{ xs: 2, md: 3 }}>
              {reels.map((reel) => (
                <Grid key={reel.id} size={{ xs: 6, sm: 4, md: 3 }}>
                  <VideoReelCard reel={reel} onSelect={openReel} size="grid" />
                </Grid>
              ))}
            </Grid>

            {totalPages > 1 && (
              <Box
                sx={{
                  mt: { xs: 5, md: 7 },
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                {currentPage > 1 ? (
                  <Link
                    href={`?${activePlatform ? `platform=${activePlatform}&` : ""}page=${currentPage - 1}`}
                    className="inline-flex items-center gap-1.5 rounded-none border border-current px-5 py-2 text-sm font-medium uppercase tracking-widest text-burgundy transition-colors hover:bg-burgundy hover:text-white"
                  >
                    ← Previous
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-none border border-border-soft px-5 py-2 text-sm font-medium uppercase tracking-widest text-muted-soft opacity-40 cursor-default">
                    ← Previous
                  </span>
                )}
                {currentPage < totalPages ? (
                  <Link
                    href={`?${activePlatform ? `platform=${activePlatform}&` : ""}page=${currentPage + 1}`}
                    className="inline-flex items-center gap-1.5 rounded-none border border-current px-5 py-2 text-sm font-medium uppercase tracking-widest text-burgundy transition-colors hover:bg-burgundy hover:text-white"
                  >
                    Next →
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-none border border-border-soft px-5 py-2 text-sm font-medium uppercase tracking-widest text-muted-soft opacity-40 cursor-default">
                    Next →
                  </span>
                )}
              </Box>
            )}
          </>
        )}
      </EditorialContainer>

      <VideoModal reel={activeReel} onClose={closeReel} />
    </Box>
  );
}
