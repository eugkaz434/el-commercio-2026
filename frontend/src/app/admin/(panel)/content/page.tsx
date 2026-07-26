import type { Metadata } from "next";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  BackgroundsSettingsEditor,
  BrandingSettingsEditor,
  ContactSettingsEditor,
  FaqSettingsEditor,
  HomepageSettings,
  PaymentSettingsEditor,
} from "@/components/admin/settings-editor";
import { SponsorsManager } from "@/components/admin/sponsors-manager";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { AnnouncementsManager } from "@/components/admin/announcements-manager";

export const metadata: Metadata = { title: "Site Content" };
export const dynamic = "force-dynamic";

export default function ContentPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Content</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Everything on the public site is edited from here — no code needed.
        </p>
      </header>

      <Tabs defaultValue="homepage">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0">
          {[
            ["branding", "Logo & Brand"],
            ["backgrounds", "Page Backgrounds"],
            ["homepage", "Homepage"],
            ["payment", "Payment / UPI"],
            ["faq", "FAQs"],
            ["contact", "Contact"],
            ["sponsors", "Sponsors"],
            ["gallery", "Gallery"],
            ["announcements", "Announcements"],
          ].map(([value, label]) => (
            <TabsTrigger
              key={value}
              value={value}
              className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold rounded-lg border border-white/10 px-4 py-2"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-6">
          <TabsContent value="branding">
            <BrandingSettingsEditor />
          </TabsContent>
          <TabsContent value="backgrounds">
            <BackgroundsSettingsEditor />
          </TabsContent>
          <TabsContent value="homepage">
            <HomepageSettings />
          </TabsContent>
          <TabsContent value="payment">
            <PaymentSettingsEditor />
          </TabsContent>
          <TabsContent value="faq">
            <FaqSettingsEditor />
          </TabsContent>
          <TabsContent value="contact">
            <ContactSettingsEditor />
          </TabsContent>
          <TabsContent value="sponsors">
            <SponsorsManager />
          </TabsContent>
          <TabsContent value="gallery">
            <GalleryManager />
          </TabsContent>
          <TabsContent value="announcements">
            <AnnouncementsManager />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
