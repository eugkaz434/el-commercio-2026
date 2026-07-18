import type { Metadata } from "next";
import { EventsManager } from "@/components/admin/events-manager";

export const metadata: Metadata = { title: "Manage Events" };
export const dynamic = "force-dynamic";

export default function AdminEventsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Events</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Create, edit, feature and hide events. Fees update live on the site.
        </p>
      </header>
      <EventsManager />
    </div>
  );
}
