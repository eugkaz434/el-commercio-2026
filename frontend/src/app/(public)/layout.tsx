import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { CommandPalette } from "@/components/shared/command-palette";
import { ScrollProgress } from "@/components/shared/scroll-progress";
import { SiteBackground } from "@/components/shared/site-background";
import { getSettings } from "@/lib/settings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { branding, backgrounds } = await getSettings(["branding", "backgrounds"]);

  return (
    <>
      <SiteBackground backgrounds={backgrounds} />
      <Navbar branding={branding} />
      <ScrollProgress />
      <CommandPalette />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}
