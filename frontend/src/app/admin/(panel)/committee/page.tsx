import type { Metadata } from "next";
import { CommitteeManager } from "@/components/admin/committee-manager";

export const metadata: Metadata = { title: "Committee" };
export const dynamic = "force-dynamic";

export default function CommitteePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Committee</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Approve volunteers and assign them to committees.
        </p>
      </header>
      <CommitteeManager />
    </div>
  );
}
