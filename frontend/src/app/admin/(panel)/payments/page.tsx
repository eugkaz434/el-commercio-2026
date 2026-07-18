import type { Metadata } from "next";
import { PaymentsManager } from "@/components/admin/payments-manager";

export const metadata: Metadata = { title: "Payments" };
export const dynamic = "force-dynamic";

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Payments</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Match UPI references against your bank app, then verify.
        </p>
      </header>
      <PaymentsManager />
    </div>
  );
}
