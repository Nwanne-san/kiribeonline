import { getCategoriesForPublic, getSiteSettingsForPublic } from "@/lib/content";
import { SiteLayout } from "@/modules/shared/layouts/SiteLayout";

// ISR instead of per-request SSR: every public page used to boot Payload and hit
// the DB on every hit (incl. bots). Data is tag-cached and publish/edit hooks call
// revalidateTag/revalidatePath, so pages stay fresh; this is just the safety net.
export const revalidate = 900;

export default async function SiteRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [siteSettings, navCategories] = await Promise.all([
    getSiteSettingsForPublic(),
    getCategoriesForPublic(),
  ]);
  return (
    <SiteLayout siteSettings={siteSettings} navCategories={navCategories}>
      {children}
    </SiteLayout>
  );
}
