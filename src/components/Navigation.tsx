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
    <header className="sticky top-0 z-50 w-full px-4 pt-4 pb-2 md:px-8">
      <div className="max-w-[1440px] mx-auto rounded-2xl glass border border-border/80 bg-surface/80 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between h-16 px-4 sm:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary/30 to-primary-hover/10 border border-primary/40 flex items-center justify-center text-primary font-bold text-base group-hover:glow-primary transition-all duration-300">
              SJ
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground leading-none font-display tracking-tight group-hover:text-primary transition-colors">
                SJOG Roster
              </h1>
              <p className="text-[10px] font-medium text-foreground-muted uppercase tracking-wider mt-1">
                JMO Scheduling
              </p>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="flex items-center gap-2">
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
                    relative px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300
                    flex items-center gap-2 font-display cursor-pointer
                    ${
                      isActive
                        ? "text-primary bg-primary/8 border border-primary/30 shadow-[0_0_15px_rgba(14,165,233,0.1)]"
                        : "text-foreground-muted hover:text-foreground hover:bg-surface-hover/50 border border-transparent"
                    }
                  `}
                >
                  <span className="text-base">{item.icon}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary glow-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Date indicator */}
          <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-surface-elevated/40 border border-border-subtle text-xs font-semibold font-display tracking-wide text-foreground-muted">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-success border border-success/30 animate-pulse" />
            <span>Active Range: May 4–22, 2026</span>
          </div>
        </div>
      </div>
    </header>
  );
}
