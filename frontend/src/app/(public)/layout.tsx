import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { CommandPalette } from "@/components/shared/command-palette";
import { ScrollProgress } from "@/components/shared/scroll-progress";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <ScrollProgress />
      <CommandPalette />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}
