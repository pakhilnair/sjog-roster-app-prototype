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

export default function DoctorPage() {
  const allDoctors = useMemo(() => getAllDoctorNames(rosterData), []);
  const [selectedDoctor, setSelectedDoctor] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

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

  const totalShifts = doctorShifts.length;
  const updatedShifts = doctorShifts.filter((s) => s.source === "both").length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Roster</h1>
        <p className="text-sm text-foreground-muted mt-1">
          Select your name to see all your shifts for May 4–22, 2026
        </p>
      </div>

      {/* Doctor Selector */}
      <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
        <label className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
          Select Doctor
        </label>
        <div className="relative">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value === "") setSelectedDoctor("");
            }}
            className="w-full px-4 py-2.5 rounded-lg bg-background border border-border text-foreground
                       placeholder-foreground-muted text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30
                       transition-all"
          />
          {searchQuery && !selectedDoctor && (
            <div className="absolute top-full left-0 right-0 mt-1 z-20 bg-surface-elevated border border-border rounded-lg shadow-xl max-h-60 overflow-y-auto">
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doctor) => (
                  <button
                    key={doctor}
                    onClick={() => {
                      setSelectedDoctor(doctor);
                      setSearchQuery(doctor);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-surface-hover
                               transition-colors border-b border-border-subtle last:border-0 cursor-pointer"
                  >
                    {doctor}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-foreground-muted">
                  No doctors found
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick select buttons */}
        {!selectedDoctor && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {allDoctors.slice(0, 12).map((doctor) => (
              <button
                key={doctor}
                onClick={() => {
                  setSelectedDoctor(doctor);
                  setSearchQuery(doctor);
                }}
                className="px-2.5 py-1 text-xs rounded-lg border border-border bg-background text-foreground-muted
                           hover:bg-surface-elevated hover:text-foreground hover:border-primary/30 transition-all cursor-pointer"
              >
                {doctor}
              </button>
            ))}
            {allDoctors.length > 12 && (
              <span className="px-2.5 py-1 text-xs text-foreground-muted">
                +{allDoctors.length - 12} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Selected Doctor View */}
      {selectedDoctor && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-surface px-4 py-3">
              <p className="text-xs text-foreground-muted font-medium uppercase tracking-wider">
                Total Shifts
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {totalShifts}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface px-4 py-3">
              <p className="text-xs text-foreground-muted font-medium uppercase tracking-wider">
                Days Working
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {doctorShifts.length}
              </p>
            </div>
            <div
              className={`rounded-xl border px-4 py-3 ${
                updatedShifts > 0
                  ? "bg-changed-bg border-changed-border"
                  : "bg-surface border-border"
              }`}
            >
              <p className="text-xs text-foreground-muted font-medium uppercase tracking-wider">
                Days with Updates
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {updatedShifts}
              </p>
            </div>
          </div>

          {/* Timeline by week */}
          <div className="space-y-6">
            {Object.entries(shiftsByWeek).map(([weekLabel, shifts]) => (
              <section key={weekLabel}>
                <h2 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider mb-3">
                  {weekLabel}
                </h2>
                <div className="space-y-2">
                  {shifts.map((entry) => {
                    const weekend = isWeekend(entry.date);

                    return (
                      <Link
                        key={entry.date}
                        href={`/day/${entry.date}`}
                        className={`
                          block rounded-xl border transition-all hover:scale-[1.005] hover:shadow-lg
                          ${
                            entry.source === "both"
                              ? "border-changed-border bg-changed-bg hover:border-changed"
                              : "border-border bg-surface hover:border-primary/30"
                          }
                        `}
                      >
                        <div className="px-4 py-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div
                                className={`
                                w-10 h-10 rounded-lg flex flex-col items-center justify-center text-xs font-bold
                                ${
                                  weekend
                                    ? "bg-surface-elevated text-foreground-muted"
                                    : "bg-primary/15 text-primary border border-primary/20"
                                }
                              `}
                              >
                                <span className="text-[9px] uppercase tracking-wider leading-none">
                                  {entry.dayOfWeek.slice(0, 3)}
                                </span>
                                <span className="text-sm leading-none">
                                  {new Date(
                                    entry.date + "T00:00:00"
                                  ).getDate()}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-foreground">
                                  {formatDate(entry.date)}
                                </p>
                                <p className="text-xs text-foreground-muted">
                                  {entry.shifts.length} assignment
                                  {entry.shifts.length > 1 ? "s" : ""}
                                  {entry.source === "both" && (
                                    <span className="text-changed ml-1">
                                      • includes daily updates
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <span className="text-foreground-muted text-sm">→</span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {entry.shifts.map((shift, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-xs"
                              >
                                <span className="font-medium text-foreground">
                                  {shift.department}
                                </span>
                                {shift.shiftTime && (
                                  <span className="text-foreground-muted tabular-nums">
                                    {shift.shiftTime}
                                  </span>
                                )}
                                {shift.role !== "regular" && (
                                  <span className="text-changed font-medium uppercase text-[9px] tracking-wider">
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

          {/* No shifts message */}
          {doctorShifts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-lg text-foreground-muted">
                No shifts found for {selectedDoctor} in this date range.
              </p>
            </div>
          )}
        </>
      )}

      {/* Empty state */}
      {!selectedDoctor && (
        <div className="text-center py-12">
          <div className="text-5xl mb-4">👨‍⚕️</div>
          <p className="text-lg text-foreground-muted">
            Select a doctor to view their roster
          </p>
          <p className="text-sm text-foreground-muted/60 mt-1">
            Search or click a name above to get started
          </p>
        </div>
      )}
    </div>
  );
}
