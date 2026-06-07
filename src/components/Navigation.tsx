"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const navItems = [
  { href: "/", label: "Weekly Overview", mobileLabel: "Overview", icon: "📋" },
  { href: "/day/2026-05-04", label: "Daily View", mobileLabel: "Daily", icon: "📅" },
  { href: "/doctor", label: "My Roster", mobileLabel: "Roster", icon: "👤" },
];

export function Navigation() {
  const pathname = usePathname();
  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [theme, setTheme] = useState<"dark" | "light">("light");

  useEffect(() => {
    // Read theme from localStorage or system preference
    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const initialTheme = savedTheme || "light";
    setTheme(initialTheme);
    if (initialTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.classList.remove("light");
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.classList.remove("light");
      document.documentElement.setAttribute("data-theme", "dark");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const threshold = 8;

      if (currentScrollY < 30) {
        setShowHeader(true);
      } else if (Math.abs(currentScrollY - lastScrollY) > threshold) {
        if (currentScrollY > lastScrollY) {
          // Scrolling down - hide header top bar
          setShowHeader(false);
        } else {
          // Scrolling up - reveal header top bar
          setShowHeader(true);
        }
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <header 
      className={`
        sticky top-0 z-50 w-full transition-all duration-300
        ${showHeader ? "px-2 pt-2 pb-1" : "px-0 pt-0 pb-0"}
        md:px-8 md:pt-4 md:pb-2
      `}
    >
      {/* Desktop Header */}
      <div className="hidden md:block max-w-[1440px] mx-auto rounded-2xl glass border border-border/80 bg-surface/80 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between h-16 px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/sjog-logo.png"
              alt="SJOG Logo"
              className="w-10 h-10 rounded-xl border border-border/40 shadow-md group-hover:scale-105 transition-transform duration-300 object-cover"
            />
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
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary glow-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Date indicator & Theme toggle */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold font-display tracking-wide text-foreground-muted">
              <span className="inline-block w-2 h-2 rounded-full bg-success border border-success/30 animate-pulse" />
              <span>Active: May 4–22, 2026</span>
            </div>
            <button
              onClick={toggleTheme}
              className="px-3.5 h-10 rounded-xl bg-surface-elevated/60 border border-border hover:border-primary/50 hover:bg-surface-hover/50 flex items-center justify-center gap-2 text-xs font-bold font-display uppercase tracking-wider transition-all duration-300 cursor-pointer active:scale-95 shrink-0 shadow-sm"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              <span className="text-sm shrink-0">{theme === "dark" ? "🌙" : "☀️"}</span>
              <span className="text-[10px] text-foreground font-semibold">{theme === "dark" ? "Dark" : "Light"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Header (Two Layers with Scroll Reveal) */}
      <div 
        className={`
          block md:hidden max-w-md mx-auto glass border-x border-b border-border/70 bg-surface/85 shadow-lg backdrop-blur-lg overflow-hidden transition-all duration-300
          ${showHeader ? "rounded-xl border-t mt-0" : "rounded-none border-t-0 mt-0"}
        `}
      >
        <div className="flex flex-col">
          {/* Layer 1: Logo & Title (Revealed on Scroll Up / Top) */}
          <div
            className={`
              flex items-center justify-between px-3.5 transition-all duration-300 overflow-hidden
              ${
                showHeader
                  ? "opacity-100 h-9 mt-1.5 border-b border-border-subtle/30 pb-1.5"
                  : "opacity-0 h-0 mt-0 pb-0 border-b-0 pointer-events-none"
              }
            `}
          >
            <Link href="/" className="flex items-center gap-2 group">
              <img
                src="/sjog-logo.png"
                alt="SJOG Logo"
                className="w-6 h-6 rounded-lg border border-border/40 object-cover"
              />
              <span className="text-[11px] font-bold text-foreground font-display tracking-tight">
                SJOG Roster
              </span>
            </Link>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[9px] font-bold font-display text-foreground-muted">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                <span>May 4–22</span>
              </div>
              <button
                onClick={toggleTheme}
                className="px-2.5 h-6 rounded-md bg-surface-elevated/65 border border-border hover:border-primary/50 flex items-center justify-center gap-1.5 text-[9px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer active:scale-95 shrink-0 shadow-sm"
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                <span className="text-[10px] shrink-0">{theme === "dark" ? "🌙" : "☀️"}</span>
                <span className="text-[8px] text-foreground font-bold">{theme === "dark" ? "Dark" : "Light"}</span>
              </button>
            </div>
          </div>

          {/* Layer 2: Tabs (Always Sticky) */}
          <nav className="flex items-center justify-around gap-1 p-1 bg-surface-elevated/10">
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
                    flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all duration-200
                    flex items-center justify-center gap-1.5 font-display cursor-pointer text-center border
                    ${
                      isActive
                        ? "text-primary bg-primary/8 border-primary/20 shadow-sm"
                        : "text-foreground-muted hover:text-foreground hover:bg-surface-hover/20 border-transparent"
                    }
                  `}
                >
                  <span className="text-[11px] shrink-0">{item.icon}</span>
                  <span>{item.mobileLabel}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
