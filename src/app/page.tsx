"use client";

import { useState } from "react";
import { rosterData } from "@/data/rosterData";
import { getWeekDates } from "@/lib/rosterUtils";
import { WeekSelector } from "@/components/WeekSelector";
import { RosterGrid } from "@/components/RosterGrid";
import { AfterhoursGrid } from "@/components/AfterhoursSection";

export default function WeeklyOverview() {
  const [selectedWeek, setSelectedWeek] = useState(3);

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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Weekly Roster Overview
          </h1>
          <p className="text-sm text-foreground-muted mt-1">
            View the complete hospital roster for each week. Click any day to see
            detailed assignments.
          </p>
        </div>
        <WeekSelector
          selectedWeek={selectedWeek}
          onWeekChange={setSelectedWeek}
        />
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Departments"
          value="16"
          icon="🏥"
        />
        <StatCard
          label="Active Doctors"
          value={totalDoctors.toString()}
          icon="👨‍⚕️"
        />
        <StatCard
          label="Days with Updates"
          value={daysWithUpdates.toString()}
          icon="📧"
          highlight={daysWithUpdates > 0}
        />
        <StatCard
          label="TBC Slots"
          value={tbcCount.toString()}
          icon="⚠️"
          highlight={tbcCount > 0}
          variant="warning"
        />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-xl bg-surface border border-border text-xs text-foreground-muted">
        <span className="font-semibold text-foreground">Legend:</span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-changed" />
          Updated from daily email
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-tbc" />
          To Be Confirmed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-medicine" />
          Medicine
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-surgery" />
          Surgery
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-haematology" />
          Haematology
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-respiratory" />
          Respiratory
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-palliative" />
          Palliative
        </span>
      </div>

      {/* Daytime Roster Grid */}
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
          <span>☀️</span> Daytime Roster
        </h2>
        <RosterGrid weekData={weekData} dates={dates} />
      </section>

      {/* Afterhours & Nights */}
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
          <span>🌙</span> Special Assignments, Afterhours & Night Cover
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
}: {
  label: string;
  value: string;
  icon: string;
  highlight?: boolean;
  variant?: "default" | "warning";
}) {
  return (
    <div
      className={`
        rounded-xl border px-4 py-3 transition-all
        ${
          highlight && variant === "warning"
            ? "bg-tbc-bg border-tbc-border"
            : highlight
            ? "bg-changed-bg border-changed-border"
            : "bg-surface border-border"
        }
      `}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-foreground-muted font-medium uppercase tracking-wider">
            {label}
          </p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
        </div>
        <span className="text-2xl opacity-60">{icon}</span>
      </div>
    </div>
  );
}
