"use client";

import { useState } from "react";
import { rosterData, ShiftCategory } from "@/data/rosterData";
import { getWeekDates } from "@/lib/rosterUtils";
import { WeekSelector } from "@/components/WeekSelector";
import { RosterGrid } from "@/components/RosterGrid";
import { AfterhoursGrid } from "@/components/AfterhoursSection";

const categories: { value: "all" | ShiftCategory; label: string; dot: string; color: string }[] = [
  { value: "all", label: "All Depts", dot: "bg-primary", color: "text-primary" },
  { value: "medicine", label: "Medicine", dot: "bg-medicine", color: "text-medicine" },
  { value: "surgery", label: "Surgery", dot: "bg-surgery", color: "text-surgery" },
  { value: "haematology", label: "Haematology", dot: "bg-haematology", color: "text-haematology" },
  { value: "respiratory", label: "Respiratory", dot: "bg-respiratory", color: "text-respiratory" },
  { value: "palliative", label: "Palliative", dot: "bg-palliative", color: "text-palliative" },
];

export default function WeeklyOverview() {
  const [selectedWeek, setSelectedWeek] = useState(3);
  const [selectedCategory, setSelectedCategory] = useState<"all" | ShiftCategory>("all");

  const dates = getWeekDates(selectedWeek);
  const weekData = rosterData.filter((d) => dates.includes(d.date));

  // Count stats for the week
  const totalDoctors = new Set(
    weekData.flatMap((d) => d.master.daytimeShifts.map((s) => s.doctor))
  ).size;
  const tbcCount = weekData.reduce(
    (count, d) =>
      count + d.master.daytimeShifts.filter((s) => s.status === "tbc").length,
    0
  );
  const daysWithUpdates = weekData.filter((d) => d.dailyUpdate !== null).length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Panel */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 p-6 rounded-2xl glass border border-border/60 bg-surface/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full filter blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-display">
            Weekly Roster <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-sm text-foreground-muted max-w-xl">
            Interactive master schedule overview for medical staff. Select weeks, filter by clinical department, and review daily email overrides.
          </p>
        </div>
        <div className="shrink-0">
          <WeekSelector
            selectedWeek={selectedWeek}
            onWeekChange={setSelectedWeek}
          />
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Departments"
          value="16"
          icon="🏥"
          colorClass="text-primary"
        />
        <StatCard
          label="Active Doctors"
          value={totalDoctors.toString()}
          icon="👨‍⚕️"
          colorClass="text-special"
        />
        <StatCard
          label="Days with Updates"
          value={daysWithUpdates.toString()}
          icon="📧"
          highlight={daysWithUpdates > 0}
          colorClass="text-changed"
        />
        <StatCard
          label="TBC Slots"
          value={tbcCount.toString()}
          icon="⚠️"
          highlight={tbcCount > 0}
          variant="warning"
          colorClass="text-tbc"
        />
      </div>

      {/* Filter Tabs & Legend */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-2 rounded-2xl glass-lighter border border-border-subtle bg-surface/20">
        {/* Interactive Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`
                  flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer font-display
                  ${
                    isActive
                      ? "bg-surface-elevated text-foreground border border-border shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
                      : "text-foreground-muted hover:text-foreground hover:bg-surface-hover/30 border border-transparent"
                  }
                `}
              >
                <span className={`w-2 h-2 rounded-full ${cat.dot} ${isActive ? "scale-110 shadow-sm" : "opacity-80"}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 px-4 py-2 text-xs font-semibold font-display tracking-wide text-foreground-muted border-t xl:border-t-0 xl:border-l border-border-subtle xl:pl-6">
          <span className="text-foreground uppercase tracking-widest text-[10px]">Legend:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-changed" />
            Changed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-tbc" />
            Unconfirmed
          </span>
        </div>
      </div>

      {/* Daytime Roster Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
            <span className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-sm">☀️</span>
            Daytime Roster
          </h2>
          <span className="text-xs text-foreground-muted font-medium bg-surface-elevated/40 px-3 py-1 rounded-lg border border-border-subtle">
            Select a day header to inspect shifts and handovers
          </span>
        </div>
        <RosterGrid weekData={weekData} dates={dates} selectedCategory={selectedCategory} />
      </section>

      {/* Afterhours & Nights */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
          <span className="w-8 h-8 rounded-lg bg-special/10 border border-special/20 flex items-center justify-center text-sm">🌙</span>
          Special Assignments, Afterhours & Night Cover
        </h2>
        <AfterhoursGrid weekData={weekData} dates={dates} />
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  highlight = false,
  variant = "default",
  colorClass = "",
}: {
  label: string;
  value: string;
  icon: string;
  highlight?: boolean;
  variant?: "default" | "warning";
  colorClass?: string;
}) {
  const isWarning = variant === "warning" && highlight;
  const isChanged = variant === "default" && highlight;

  return (
    <div
      className={`
        relative rounded-2xl border p-5 transition-all duration-300 overflow-hidden group hover:scale-[1.01] hover:shadow-lg
        ${
          isWarning
            ? "bg-tbc-bg/60 border-tbc-border/80 shadow-[0_4px_20px_rgba(249,115,22,0.05)]"
            : isChanged
            ? "bg-changed-bg/60 border-changed-border/80 shadow-[0_4px_20px_rgba(251,191,36,0.05)]"
            : "bg-surface/50 border-border/80 shadow-md"
        }
      `}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-foreground/2 rounded-full filter blur-xl pointer-events-none -mr-6 -mt-6 group-hover:bg-primary/5 transition-all duration-300" />
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[10px] text-foreground-muted font-extrabold uppercase tracking-wider font-display">
            {label}
          </p>
          <p className="text-3xl font-extrabold tracking-tight text-foreground font-display tabular-nums">
            {value}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-background/60 border border-border-subtle flex items-center justify-center text-2xl group-hover:scale-105 transition-transform duration-300 shadow-inner ${colorClass}`}>
          {icon}
        </div>
      </div>
      {/* Decorative pulse glow for warnings */}
      {isWarning && (
        <span className="absolute top-2 right-2 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tbc opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-tbc"></span>
        </span>
      )}
    </div>
  );
}
