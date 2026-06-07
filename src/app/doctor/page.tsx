"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { rosterData } from "@/data/rosterData";
import {
  getAllDoctorNames,
  getDoctorShifts,
  formatDate,
  isWeekend,
} from "@/lib/rosterUtils";
import { ShiftBadge } from "@/components/ShiftBadge";

// List of all dates in the range
const allDates = [
  "2026-05-04", "2026-05-05", "2026-05-06", "2026-05-07", "2026-05-08",
  "2026-05-09", "2026-05-10", "2026-05-11", "2026-05-12", "2026-05-13",
  "2026-05-14", "2026-05-15", "2026-05-16", "2026-05-17", "2026-05-18",
  "2026-05-19", "2026-05-20", "2026-05-21", "2026-05-22"
];

function calculateShiftHours(timeStr: string): number {
  if (!timeStr) return 8;
  const clean = timeStr.toLowerCase().replace(/[\s\.]/g, "");
  if (clean.includes("1200finish")) return 4;
  if (clean.includes("1330-1600")) return 2.5;
  if (clean.includes("0730-1930")) return 12;
  if (clean.includes("1900-0800")) return 13;
  if (clean.includes("2200-0700")) return 9;
  if (clean.includes("2100-0830")) return 11.5;
  if (clean.includes("1530-2300")) return 7.5;
  if (clean.includes("0800-1600")) return 8;
  if (clean.includes("0700-1500")) return 8;
  if (clean.includes("0700-1600")) return 9;
  if (clean.includes("0830-1630")) return 8;

  const match = clean.match(/(\d{4})-(\d{4})/);
  if (match) {
    const start = parseInt(match[1]);
    const end = parseInt(match[2]);
    const startMin = Math.floor(start / 100) * 60 + (start % 100);
    let endMin = Math.floor(end / 100) * 60 + (end % 100);
    if (endMin < startMin) endMin += 24 * 60; // overnight
    return (endMin - startMin) / 60;
  }
  return 8;
}

export default function DoctorPage() {
  const allDoctors = useMemo(() => getAllDoctorNames(rosterData), []);
  const [selectedDoctor, setSelectedDoctor] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredDoctors = useMemo(() => {
    if (!searchQuery) return allDoctors;
    const q = searchQuery.toLowerCase();
    return allDoctors.filter((d) => d.toLowerCase().includes(q));
  }, [allDoctors, searchQuery]);

  const doctorShifts = useMemo(
    () => (selectedDoctor ? getDoctorShifts(rosterData, selectedDoctor) : []),
    [selectedDoctor]
  );

  // Group shifts by week
  const shiftsByWeek = useMemo(() => {
    const weeks: Record<string, typeof doctorShifts> = {};
    for (const shift of doctorShifts) {
      const date = new Date(shift.date + "T00:00:00");
      const day = date.getDate();
      let week: string;
      if (day >= 4 && day <= 10) week = "Week 3 (May 4–10)";
      else if (day >= 11 && day <= 17) week = "Week 4 (May 11–17)";
      else week = "Week 5 (May 18–22)";

      if (!weeks[week]) weeks[week] = [];
      weeks[week].push(shift);
    }
    return weeks;
  }, [doctorShifts]);

  // Statistics calculations
  const stats = useMemo(() => {
    let shiftsCount = 0;
    let weekendCount = 0;
    let totalHours = 0;
    let updatedCount = 0;

    for (const entry of doctorShifts) {
      shiftsCount += entry.shifts.length;
      if (isWeekend(entry.date)) {
        weekendCount += entry.shifts.length;
      }
      if (entry.source === "both") {
        updatedCount++;
      }
      for (const shift of entry.shifts) {
        totalHours += calculateShiftHours(shift.shiftTime);
      }
    }

    return {
      shiftsCount,
      weekendCount,
      totalHours: Math.round(totalHours * 10) / 10,
      updatedCount,
    };
  }, [doctorShifts]);

  // Map dates to schedule status for horizontal scroll strip
  const horizontalSchedule = useMemo(() => {
    return allDates.map((dateStr) => {
      const date = new Date(dateStr + "T00:00:00");
      const dayShort = date.toLocaleDateString("en-AU", { weekday: "short" });
      const dayNum = date.getDate();
      const match = doctorShifts.find((s) => s.date === dateStr);

      return {
        dateStr,
        dayShort,
        dayNum,
        isWorking: !!match,
        shifts: match ? match.shifts : [],
        isWeekend: isWeekend(dateStr),
      };
    });
  }, [doctorShifts]);

  const handleExport = (type: string) => {
    setToastMessage(`mock:${type}`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in relative">
      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in p-4 rounded-xl glass border border-success/30 bg-success-bg text-foreground shadow-2xl flex items-center gap-3">
          <span className="text-xl">📅</span>
          <div>
            <p className="text-xs font-bold font-display uppercase tracking-wider text-success">
              Calendar Sync Success
            </p>
            <p className="text-xs text-foreground-muted mt-0.5">
              {toastMessage.includes("ical")
                ? `Successfully synced schedule for ${selectedDoctor} to Apple/Outlook Calendar!`
                : `Successfully linked schedule for ${selectedDoctor} to Google Calendar!`}
            </p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-xs font-bold text-foreground-muted hover:text-foreground cursor-pointer px-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl glass border border-border/60 bg-surface/30">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-display">
            Doctor <span className="text-gradient">Portal</span>
          </h1>
          <p className="text-sm text-foreground-muted mt-1">
            Search your name to inspect your individual rosters, track hours, and export shifts.
          </p>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="rounded-2xl border border-border bg-surface/50 p-6 space-y-4 shadow-md">
        <label className="text-[10px] font-extrabold text-foreground-muted uppercase tracking-widest font-display">
          Search Doctor Profile
        </label>
        <div className="relative">
          <input
            type="text"
            placeholder="Type name (e.g. Aarthi Srikanth, Jack Ayscough)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value === "") setSelectedDoctor("");
            }}
            className="w-full px-4 py-3.5 rounded-xl bg-background border border-border/80 text-foreground
                       placeholder-foreground-muted text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20
                       transition-all font-display"
          />
          {searchQuery && !selectedDoctor && (
            <div className="absolute top-full left-0 right-0 mt-1.5 z-20 bg-surface-elevated border border-border/85 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doctor) => (
                  <button
                    key={doctor}
                    onClick={() => {
                      setSelectedDoctor(doctor);
                      setSearchQuery(doctor);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-surface-hover/60
                               transition-colors border-b border-border-subtle last:border-0 cursor-pointer font-display font-semibold"
                  >
                    {doctor}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-foreground-muted">
                  No profiles found matching search query
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick select buttons */}
        {!selectedDoctor && (
          <div className="space-y-2">
            <p className="text-[9px] font-extrabold text-foreground-muted/60 uppercase tracking-widest font-display">
              Sample Doctor Profiles
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allDoctors.slice(0, 10).map((doctor) => (
                <button
                  key={doctor}
                  onClick={() => {
                    setSelectedDoctor(doctor);
                    setSearchQuery(doctor);
                  }}
                  className="px-3 py-1.5 text-xs font-bold rounded-xl border border-border bg-background text-foreground-muted
                             hover:bg-surface-elevated/40 hover:text-foreground hover:border-primary/40 transition-all cursor-pointer font-display"
                >
                  {doctor}
                </button>
              ))}
              {allDoctors.length > 10 && (
                <span className="px-2.5 py-1.5 text-xs font-bold text-foreground-muted/50 font-display">
                  +{allDoctors.length - 10} others
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Selected Doctor View */}
      {selectedDoctor && (
        <>
          {/* Workload Stats Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <DashboardCard
              label="Scheduled Shifts"
              value={stats.shiftsCount.toString()}
              description="Total assignments"
              icon="📆"
            />
            <DashboardCard
              label="Estimated Workload"
              value={`${stats.totalHours} hrs`}
              description="Calculated shift durations"
              icon="⏳"
            />
            <DashboardCard
              label="Weekend Duty"
              value={stats.weekendCount.toString()}
              description="Sat/Sun shifts assigned"
              icon="🗓️"
            />
            <DashboardCard
              label="Daily Adjustments"
              value={stats.updatedCount.toString()}
              description="Roster overrides"
              icon="📧"
              colorStyle={stats.updatedCount > 0 ? "text-changed border-changed-border/40 bg-changed-bg/10" : ""}
            />
          </div>

          {/* Horizontal Scroll Capsule Calendar Strip */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground-muted font-display">
              Roster Calendar Strip (At-a-Glance)
            </h3>
            <div className="overflow-x-auto flex gap-2 pb-3 snap-x scroll-smooth">
              {horizontalSchedule.map((day) => {
                let badgeLabel = "OFF";
                let badgeStyle = "bg-background/20 border-border-subtle text-foreground-muted/40";

                if (day.isWorking) {
                  badgeLabel = day.shifts.map((s) => {
                    if (s.department.includes("Gen Med")) return "MED";
                    if (s.department.includes("Geris")) return "GER";
                    if (s.department.includes("Surg")) return "SURG";
                    if (s.department.includes("Colorectal")) return "COL";
                    if (s.department.includes("ICU")) return "ICU";
                    if (s.department.includes("Rapid")) return "RR";
                    if (s.department.includes("Night")) return "NIGHT";
                    return "WORK";
                  })[0] || "WORK";

                  badgeStyle = "bg-primary-dim/15 border-primary/45 text-primary shadow-[0_0_10px_rgba(14,165,233,0.08)] scale-[1.01]";
                }

                return (
                  <div
                    key={day.dateStr}
                    className={`flex-shrink-0 w-[65px] p-3 rounded-2xl border flex flex-col items-center justify-between text-center snap-start transition-all
                      ${day.isWeekend && !day.isWorking ? "bg-surface-elevated/20 border-border-subtle" : "bg-surface/50 border-border/80"}
                      ${day.isWorking ? "ring-1 ring-primary/25" : ""}`}
                  >
                    <span className="text-[10px] font-bold text-foreground-muted/50 uppercase font-display leading-none">
                      {day.dayShort}
                    </span>
                    <span className="text-base font-extrabold text-foreground font-display leading-none my-1.5">
                      {day.dayNum}
                    </span>
                    <span className={`w-full py-0.5 text-[8px] font-extrabold uppercase rounded border ${badgeStyle} font-display`}>
                      {badgeLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions & Calendar Sync Strip */}
          <div className="p-5 rounded-2xl glass border border-border/60 bg-surface/30 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-0.5 text-center sm:text-left">
              <h4 className="text-sm font-bold text-foreground font-display">
                Synchronize Schedule
              </h4>
              <p className="text-xs text-foreground-muted">
                Sync {selectedDoctor}'s shifts directly to your personal calendars.
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => handleExport("ical")}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-border bg-surface text-xs font-bold font-display uppercase tracking-wider hover:bg-surface-elevated hover:text-foreground cursor-pointer text-foreground-muted transition-colors"
              >
                Apple / Outlook iCal
              </button>
              <button
                onClick={() => handleExport("google")}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-primary/30 bg-primary/10 text-xs font-bold font-display uppercase tracking-wider hover:bg-primary/25 text-primary cursor-pointer transition-colors shadow-md"
              >
                Google Calendar
              </button>
            </div>
          </div>

          {/* Detailed Timeline List */}
          <div className="space-y-6">
            {Object.entries(shiftsByWeek).map(([weekLabel, shifts]) => (
              <section key={weekLabel} className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-foreground-muted font-display pl-2 border-l-2 border-primary/60">
                  {weekLabel}
                </h2>
                <div className="space-y-3">
                  {shifts.map((entry) => {
                    const weekend = isWeekend(entry.date);

                    return (
                      <Link
                        key={entry.date}
                        href={`/day/${entry.date}`}
                        className={`
                          block rounded-2xl border transition-all duration-200 hover:scale-[1.002] hover:shadow-lg cursor-pointer
                          ${
                            entry.source === "both"
                              ? "border-changed-border/80 bg-changed-bg/10 hover:border-changed"
                              : "border-border/80 bg-surface/50 hover:border-primary/45"
                          }
                        `}
                      >
                        <div className="px-5 py-4 space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={`
                                w-11 h-11 rounded-xl flex flex-col items-center justify-center text-xs font-bold font-display
                                ${
                                  weekend
                                    ? "bg-surface-elevated border border-border-subtle text-foreground-muted/60"
                                    : "bg-primary/8 text-primary border border-primary/25 shadow-sm shadow-primary/5"
                                }
                              `}
                              >
                                <span className="text-[8px] font-extrabold uppercase tracking-wider leading-none">
                                  {entry.dayOfWeek.slice(0, 3)}
                                </span>
                                <span className="text-base font-extrabold leading-none mt-0.5">
                                  {new Date(entry.date + "T00:00:00").getDate()}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground font-display">
                                  {formatDate(entry.date)}
                                </p>
                                <p className="text-xs text-foreground-muted">
                                  {entry.shifts.length} active assignment
                                  {entry.shifts.length > 1 ? "s" : ""}
                                  {entry.source === "both" && (
                                    <span className="text-changed font-semibold ml-1.5">
                                      • includes daily adjustments
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <span className="text-foreground-muted text-sm shrink-0">➔</span>
                          </div>

                          <div className="flex flex-wrap gap-2.5 border-t border-border-subtle pt-3">
                            {entry.shifts.map((shift, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-background/55 border border-border-subtle text-xs"
                              >
                                <span className="font-bold text-foreground font-display">
                                  {shift.department}
                                </span>
                                {shift.shiftTime && (
                                  <span className="text-foreground-muted tabular-nums font-semibold">
                                    {shift.shiftTime}
                                  </span>
                                )}
                                {shift.role !== "regular" && (
                                  <span className="text-changed font-extrabold uppercase text-[9px] tracking-widest font-display bg-changed-bg border border-changed-border/40 px-1 rounded">
                                    {shift.role}
                                  </span>
                                )}
                                {shift.pagerCode && (
                                  <ShiftBadge
                                    pagerCode={shift.pagerCode}
                                    variant="compact"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* No shifts state */}
          {doctorShifts.length === 0 && (
            <div className="text-center py-12 glass rounded-2xl border border-border bg-surface/30">
              <p className="text-sm font-semibold text-foreground-muted">
                No shifts allocated for {selectedDoctor} in the current system records.
              </p>
            </div>
          )}
        </>
      )}

      {/* Profile Selector Placeholder */}
      {!selectedDoctor && (
        <div className="text-center py-16 rounded-2xl border border-dashed border-border/80 bg-surface/10 space-y-4">
          <div className="text-5xl animate-pulse">👨‍⚕️</div>
          <div className="space-y-1">
            <p className="text-base font-bold text-foreground font-display">
              No Profile Selected
            </p>
            <p className="text-xs text-foreground-muted max-w-xs mx-auto">
              Search a doctor name or click a quick-select tag above to inspect hours, duties, and calendar exports.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardCard({
  label,
  value,
  description,
  icon,
  colorStyle = "",
}: {
  label: string;
  value: string;
  description: string;
  icon: string;
  colorStyle?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border/80 bg-surface/50 p-3 md:p-5 shadow-md flex items-start justify-between gap-2 md:gap-4 group hover:scale-[1.01] transition-transform duration-200 ${colorStyle}`}
    >
      <div className="space-y-1 min-w-0 flex-1">
        <p className="text-[9px] md:text-[10px] text-foreground-muted font-extrabold uppercase tracking-widest font-display truncate">
          {label}
        </p>
        <p className="text-xl md:text-2xl font-black text-foreground tracking-tight font-display tabular-nums truncate">
          {value}
        </p>
        <p className="text-[9px] md:text-[10px] text-foreground-muted/70 leading-normal line-clamp-2">
          {description}
        </p>
      </div>
      <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-background/50 border border-border-subtle flex items-center justify-center text-lg md:text-xl shrink-0 group-hover:scale-105 transition-transform duration-200 shadow-inner">
        {icon}
      </div>
    </div>
  );
}
