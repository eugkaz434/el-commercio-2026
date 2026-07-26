"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings2,
  Trophy,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/shared/brand-logo";
import { createClient } from "@/lib/supabase/client";
import { isLocalMode } from "@/lib/mode";
import { cn } from "@/lib/utils";

export const adminNav = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/registrations", label: "Registrations", icon: Users },
  { href: "/admin/committee", label: "Committee", icon: UserCheck },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/images", label: "Images", icon: Images },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/results", label: "Results", icon: Trophy },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/content", label: "Content", icon: Settings2 },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    if (!isLocalMode()) {
      try {
        await createClient().auth.signOut();
      } catch {
        // ignore — credential logout above already cleared the session
      }
    }
    router.push("/admin/login");
    router.refresh();
  };

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {adminNav.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              active
                ? "bg-gold/10 font-medium text-gold"
                : "text-muted-foreground hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="bg-sidebar sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/5 px-4 lg:hidden">
        <p className="font-display text-sm font-bold text-white">
          ELC<span className="text-gold">’26</span> Admin
        </p>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="text-white"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="bg-sidebar fixed inset-x-0 top-14 z-40 flex flex-col gap-2 border-b border-white/5 p-4 lg:hidden">
          {nav}
          <Button
            variant="ghost"
            onClick={signOut}
            className="text-muted-foreground justify-start hover:text-white"
          >
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="bg-sidebar sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-white/5 p-4 lg:flex">
        <Link href="/" className="mb-8 block px-3 pt-2">
          <BrandLogo compact className="mb-2" />
          <p className="text-muted-foreground font-mono text-[0.65rem] tracking-[0.25em] uppercase">
            Control room
          </p>
        </Link>
        {nav}
        <Button
          variant="ghost"
          onClick={signOut}
          className="text-muted-foreground mt-4 justify-start hover:text-white"
        >
          <LogOut className="size-4" /> Sign out
        </Button>
      </aside>
    </>
  );
}
