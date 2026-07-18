import type { Metadata } from "next";
import { RegistrationsManager } from "@/components/admin/registrations-manager";

export const metadata: Metadata = { title: "Registrations" };
export const dynamic = "force-dynamic";

export default function RegistrationsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">
          Registrations
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Outside participants — search, edit, verify and export.
        </p>
      </header>
      <RegistrationsManager />
    </div>
  );
}
