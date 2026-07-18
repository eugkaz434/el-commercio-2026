import type { Metadata } from "next";
import { ResultsManager } from "@/components/admin/results-manager";
import { AttendanceScanner } from "@/components/admin/attendance-scanner";

export const metadata: Metadata = { title: "Results & Attendance" };
export const dynamic = "force-dynamic";

export default function ResultsPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-2xl font-bold text-white">
            Results &amp; attendance
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Publish winners to the public leaderboard and mark attendance at the
            gate.
          </p>
        </header>
        <ResultsManager />
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-white">
          Attendance scanner
        </h2>
        <AttendanceScanner />
      </div>
    </div>
  );
}
