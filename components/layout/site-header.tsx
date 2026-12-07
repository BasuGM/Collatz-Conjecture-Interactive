"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "/learn", label: "Learn" },
  { href: "/studio", label: "Studio" },
  { href: "/compare", label: "Compare" },
  { href: "/tree", label: "Tree" },
  { href: "/lab", label: "Lab" },
  { href: "/simulator", label: "Rules" },
  { href: "/gallery", label: "Gallery" },
  { href: "/challenges", label: "Challenges" },
  { href: "/mystery", label: "Mystery" },
] as const;

function isCurrent(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#141414]/80 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:gap-4 sm:px-10 md:px-12 lg:px-16 xl:px-20">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Collatz home">
          <svg width="28" height="16" viewBox="0 0 28 16" aria-hidden="true">
            <path
              d="M1 13 L6 8 L10 11 L15 4 L20 9 L27 2"
              fill="none"
              stroke="#E50914"
              strokeWidth="1.7"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-sm font-semibold tracking-[0.22em]">COLLATZ</span>
        </Link>
        <nav className="hidden min-w-0 flex-1 items-center gap-x-4 gap-y-1 overflow-x-auto lg:flex xl:gap-x-6" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              className={cn(
                "shrink-0 text-sm text-zinc-300 hover:text-white",
                isCurrent(pathname, link.href) && "text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="ml-auto inline-flex size-11 items-center justify-center rounded-md text-white hover:bg-white/10 lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </DialogTrigger>
          <DialogContent title="COLLATZ">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                  className="rounded-md px-3 py-3 text-lg hover:bg-white/10"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
