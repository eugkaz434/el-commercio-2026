"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Home,
  Image as ImageIcon,
  Mail,
  Megaphone,
  QrCode,
  ScanLine,
  Trophy,
  UserPlus,
  Users,
  Award,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

const pages = [
  { href: "/", label: "Home", icon: Home },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/announcements", label: "Announcements", icon: Megaphone },
  { href: "/contact", label: "Contact", icon: Mail },
];

const actions = [
  { href: "/register/participant", label: "Register as participant", icon: UserPlus },
  { href: "/register/committee", label: "Join the committee", icon: Users },
  { href: "/background-removal", label: "Remove photo background", icon: ScanLine },
  { href: "/verify", label: "Verify a registration", icon: QrCode },
  { href: "/certificates", label: "Download certificate", icon: Award },
];

/** ⌘K / Ctrl+K command palette, mounted on every public page. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search pages and actions…" />
      <CommandList>
        <CommandEmpty>Nothing found.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((p) => (
            <CommandItem key={p.href} onSelect={() => go(p.href)}>
              <p.icon className="mr-2 size-4" />
              {p.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          {actions.map((a) => (
            <CommandItem key={a.href} onSelect={() => go(a.href)}>
              <a.icon className="mr-2 size-4" />
              {a.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
