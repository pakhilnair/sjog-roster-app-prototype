"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Weekly Overview", icon: "📋" },
  { href: "/day/2026-05-04", label: "Daily View", icon: "📅" },
  { href: "/doctor", label: "My Roster", icon: "👤" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 glass border-b border-border">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm group-hover:bg-primary/30 transition-colors">
              SJ
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold text-foreground leading-none">
                SJOG Roster
              </h1>
              <p className="text-xs text-foreground-muted mt-0.5">
                Doctor Scheduling
              </p>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    flex items-center gap-2
                    ${
                      isActive
                        ? "text-primary bg-primary/10 border border-primary/20"
                        : "text-foreground-muted hover:text-foreground hover:bg-surface-elevated"
                    }
                  `}
                >
                  <span className="text-base">{item.icon}</span>
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Date indicator */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-foreground-muted">
            <span className="inline-block w-2 h-2 rounded-full bg-success animate-pulse" />
            <span>May 4–22, 2026</span>
          </div>
        </div>
      </div>
    </header>
  );
}
