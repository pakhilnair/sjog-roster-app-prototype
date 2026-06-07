"use client";

import { use, useState } from "react";
import Link from "next/link";
import { rosterData, MasterShift, DailyShiftEntry } from "@/data/rosterData";
import {
  formatDateLong,
  getRosterForDate,
  getAdjacentDates,
  categoryColors,
  departmentGroups,
  isWeekend,
} from "@/lib/rosterUtils";
import { ShiftBadge, ChangeBadge } from "@/components/ShiftBadge";

export default function DailyDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = use(params);
  const dayRoster = getRosterForDate(rosterData, date);
  const { prev, next } = getAdjacentDates(rosterData, date);
  const weekend = isWeekend(date);

  if (!dayRoster) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-3xl font-bold text-foreground font-display">No Data Available</h1>
        <p className="text-foreground-muted">No roster records found for {date}.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface border border-border text-sm font-semibold hover:bg-surface-elevated transition-colors"
        >
          ← Back to Weekly Overview
        </Link>
      </div>
    );
  }

  const jmosDown = dayRoster.dailyUpdate?.jmosDown || 0;
  const totalSlots = dayRoster.master.daytimeShifts.length || 16;
  const staffedSlots = Math.max(0, totalSlots - jmosDown);
  const staffingPercentage = Math.round((staffedSlots / totalSlots) * 100);

  // Parse daily email rapid response
  let dailyRapidResponse: { doctor: string; pagerCode?: string; notes?: string } | null = null;
  if (dayRoster.dailyUpdate) {
    for (const ds of dayRoster.dailyUpdate.dayShifts) {
      if (
        ds.departments.some(
          (d) =>
            d.toLowerCase().includes("rapid") ||
            d.toLowerCase().includes("response")
        )
      ) {
        dailyRapidResponse = {
          doctor: ds.doctor,
          pagerCode: ds.pagerCode,
          notes: ds.notes,
        };
      }
    }
  }

  // Staffing progress ring color classes
  const ringColor =
    jmosDown === 0
      ? "text-success"
      : jmosDown <= 1
      ? "text-changed"
      : "text-danger";

  const ringBg =
    jmosDown === 0
      ? "bg-success-bg/20"
      : jmosDown <= 1
      ? "bg-changed-bg/20"
      : "bg-danger-bg/20";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl glass border border-border/60 bg-surface/30">
        <div className="flex items-center justify-between w-full sm:w-auto gap-3">
          {prev ? (
            <Link
              href={`/day/${prev}`}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-surface border border-border text-foreground-muted hover:text-foreground hover:bg-surface-hover hover:border-primary/50 transition-all cursor-pointer shrink-0"
              title="Previous Day"
            >
              ←
            </Link>
          ) : (
            <div className="w-10 h-10 shrink-0" />
          )}

          <div className="text-center sm:text-left flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-foreground font-display tracking-tight truncate">
              {formatDateLong(date)}
            </h1>
            {weekend ? (
              <span className="text-[10px] font-bold text-foreground-muted bg-surface-elevated/80 border border-border-subtle px-2 py-0.5 rounded uppercase tracking-wider mt-1 inline-block">
                Weekend — Master Roster Only
              </span>
            ) : dayRoster.dailyUpdate ? (
              <span className="text-[10px] font-bold text-primary bg-primary/8 border border-primary/20 px-2 py-0.5 rounded uppercase tracking-wider mt-1 inline-block">
                Daily Email Integrated
              </span>
            ) : (
              <span className="text-[10px] font-bold text-foreground-muted bg-surface-elevated/40 border border-border-subtle px-2 py-0.5 rounded uppercase tracking-wider mt-1 inline-block">
                Master Schedule Only
              </span>
            )}
          </div>

          {next ? (
            <Link
              href={`/day/${next}`}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-surface border border-border text-foreground-muted hover:text-foreground hover:bg-surface-hover hover:border-primary/50 transition-all cursor-pointer shrink-0"
              title="Next Day"
            >
              →
            </Link>
          ) : (
            <div className="w-10 h-10 shrink-0" />
          )}
        </div>

        <Link
          href="/"
          className="w-full sm:w-auto text-center text-xs font-bold uppercase tracking-wider text-foreground-muted hover:text-foreground px-4 py-2.5 rounded-xl border border-border bg-surface hover:bg-surface-elevated transition-all cursor-pointer font-display"
        >
          ← Weekly Grid
        </Link>
      </div>

      {/* Staffing Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Circular Staffing Ring */}
        <div className="lg:col-span-1 p-6 rounded-2xl glass border border-border/80 bg-surface/50 flex flex-col items-center justify-center text-center space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-foreground-muted font-display">
            Staffing Status
          </h3>
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="60"
                className="stroke-border-subtle fill-transparent"
                strokeWidth="10"
              />
              <circle
                cx="72"
                cy="72"
                r="60"
                className={`fill-transparent transition-all duration-1000 ease-out ${ringColor}`}
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 60}
                strokeDashoffset={2 * Math.PI * 60 * (1 - staffingPercentage / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center space-y-0.5">
              <span className="text-3xl font-extrabold tracking-tight font-display text-foreground">
                {jmosDown > 0 ? `-${jmosDown}` : "100%"}
              </span>
              <span className="text-[9px] font-extrabold uppercase text-foreground-muted tracking-wider">
                {jmosDown > 0 ? "JMOs Down" : "Staffed"}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground font-display">
              {jmosDown > 0
                ? `${staffedSlots} of ${totalSlots} positions active`
                : "All departments fully operational"}
            </p>
            <p className="text-xs text-foreground-muted">
              {dayRoster.dailyUpdate
                ? "Calculated from daily email bulletin updates"
                : "No schedule adjustments reported today"}
            </p>
          </div>
        </div>

        {/* Rapid Medical Response Hero */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass border border-special-border/60 bg-special-bg/10 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-special/5 rounded-full filter blur-3xl pointer-events-none -mr-16 -mt-16" />
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-base">🚨</span>
              <span className="text-xs font-bold uppercase tracking-widest text-special font-display">
                Rapid Medical Response
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <h2 className="text-2xl font-black text-foreground font-display tracking-tight">
                {dailyRapidResponse?.doctor ||
                  dayRoster.master.rapidResponse?.doctor ||
                  "Unassigned"}
              </h2>
              {dailyRapidResponse?.pagerCode && (
                <span className="px-2 py-0.5 rounded-md bg-special/10 border border-special/30 text-special text-[10px] font-extrabold font-display">
                  {dailyRapidResponse.pagerCode}
                </span>
              )}
            </div>

            {/* If modified from master, show visual diff */}
            {dailyRapidResponse &&
              dayRoster.master.rapidResponse &&
              dailyRapidResponse.doctor !== dayRoster.master.rapidResponse.doctor && (
                <div className="flex items-center gap-2 text-xs text-foreground-muted font-medium bg-changed-bg/40 border border-changed-border/40 px-3 py-1.5 rounded-lg w-max animate-fade-in">
                  <span className="line-through">{dayRoster.master.rapidResponse.doctor}</span>
                  <span>➔</span>
                  <span className="text-changed font-bold">{dailyRapidResponse.doctor}</span>
                  <ChangeBadge type="changed" />
                </div>
              )}

            {dailyRapidResponse?.notes && (
              <p className="text-xs text-foreground-muted/80 italic bg-surface-elevated/40 p-2.5 rounded-lg border border-border-subtle max-w-xl">
                Note: {dailyRapidResponse.notes}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-foreground-muted font-semibold">
            <span>Shift Time: {dayRoster.master.rapidResponse?.shiftTime || "08:00 - 15:30"}</span>
            <span>Pager Coverage: Rapid response handovers apply</span>
          </div>
        </div>
      </div>

      {/* Split-Timeline: Master vs Actual Shifts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
            <span className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-sm">📅</span>
            Timeline & Comparative Schedule
          </h2>
          <div className="flex items-center gap-4 text-xs text-foreground-muted font-semibold font-display uppercase tracking-wider">
            <span className="hidden sm:inline">Master Plan</span>
            <span className="hidden sm:inline">➔</span>
            <span className="hidden sm:inline">Daily Update</span>
          </div>
        </div>

        {/* Timeline Table/Grid */}
        <div className="space-y-4">
          {departmentGroups.map((group) => {
            const groupShifts = dayRoster.master.daytimeShifts.filter((s) =>
              group.departments.includes(s.department)
            );
            if (groupShifts.length === 0) return null;

            const colors = categoryColors[group.category];

            return (
              <div
                key={group.category}
                className="rounded-2xl border border-border/80 bg-surface/30 overflow-hidden shadow-md"
              >
                {/* Category Header Banner */}
                <div className={`px-5 py-2.5 border-b border-border/80 flex items-center gap-2.5 ${colors.bg}`}>
                  <span className={`w-2 h-2 rounded-full ${colors.dot} shadow-[0_0_6px_currentColor]`} />
                  <span className={`text-xs font-bold uppercase tracking-wider font-display ${colors.text}`}>
                    {group.label}
                  </span>
                </div>

                <div className="divide-y divide-border-subtle">
                  {groupShifts.map((shift) => {
                    const dailyEntry = findDailyMatch(
                      shift.department,
                      dayRoster.dailyUpdate?.dayShifts || []
                    );
                    const hasChange =
                      dailyEntry && dailyEntry.doctor !== shift.doctor;
                    const isTbc = shift.status === "tbc" && !dailyEntry;

                    return (
                      <div
                        key={shift.department}
                        className={`px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center transition-colors
                          ${hasChange ? "bg-changed-bg/20" : ""}
                          ${isTbc ? "bg-tbc-bg/20" : ""}`}
                      >
                        {/* LEFT PANEL: Master Plan */}
                        <div className="space-y-1">
                          <p className="text-xs font-bold uppercase tracking-widest text-foreground-muted/60 font-display">
                            {shift.department}
                          </p>
                          <div className="flex items-center gap-2.5">
                            <span className="text-xs font-semibold text-foreground-muted">Master:</span>
                            <span
                              className={`text-sm font-semibold font-display ${
                                isTbc ? "text-tbc italic" : "text-foreground-muted"
                              } ${hasChange ? "line-through text-foreground-dim" : ""}`}
                            >
                              {isTbc ? "To Be Confirmed (TBC)" : shift.doctor}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-2 py-0.5 rounded bg-background/50 border border-border-subtle text-[10px] text-foreground-muted font-bold font-display tabular-nums">
                              {shift.shiftTime}
                            </span>
                            {shift.halfDay && (
                              <span className="text-[10px] text-foreground-muted/70 bg-surface-elevated/40 border border-border-subtle px-1.5 py-0.5 rounded font-medium">
                                Half day {shift.halfDay}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* RIGHT PANEL: Daily Updates / Actual Status */}
                        <div className="flex items-center justify-between gap-4 border-t md:border-t-0 border-border-subtle pt-3 md:pt-0">
                          {/* Commit comparison line or indicator */}
                          <div className="hidden md:flex items-center justify-center shrink-0 w-8">
                            <span className={`text-base ${hasChange ? "text-changed animate-pulse" : "text-foreground-dim/40"}`}>
                              ➔
                            </span>
                          </div>

                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-foreground-muted">Actual:</span>
                              {hasChange ? (
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-bold text-changed font-display">
                                    {dailyEntry.doctor}
                                  </span>
                                  <ChangeBadge type="changed" />
                                </div>
                              ) : dailyEntry ? (
                                <span className="text-sm font-bold text-foreground font-display">
                                  {dailyEntry.doctor}
                                  {dailyEntry.action !== "cover" && (
                                    <span className="text-xs font-medium text-foreground-muted ml-1.5">
                                      ({dailyEntry.action})
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <span className={`text-sm font-bold font-display ${isTbc ? "text-tbc italic" : "text-foreground"}`}>
                                  {isTbc ? "TBC" : shift.doctor}
                                </span>
                              )}
                            </div>

                            {/* Additional cover note */}
                            {dailyEntry?.notes && (
                              <p className="text-xs text-foreground-muted/70 italic mt-0.5">
                                Note: {dailyEntry.notes}
                              </p>
                            )}

                            {/* Pager details */}
                            {dailyEntry?.pagerCode && (
                              <div className="mt-1">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-changed-bg border border-changed-border/40 text-changed text-[9px] font-extrabold font-display">
                                  <span className="w-1.5 h-1.5 rounded-full bg-changed shadow-[0_0_4px_currentColor]" />
                                  PAGER: {dailyEntry.pagerCode}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Afterhours from Daily Email */}
      {dayRoster.dailyUpdate && dayRoster.dailyUpdate.afterhoursShifts.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
            <span className="w-8 h-8 rounded-lg bg-changed/10 border border-changed/25 flex items-center justify-center text-sm">🌆</span>
            Afterhours Cover & Split Shifts (Daily Bulletin)
          </h2>
          <div className="rounded-2xl border border-border/80 bg-surface/40 overflow-hidden shadow-md">
            <div className="divide-y divide-border-subtle">
              {dayRoster.dailyUpdate.afterhoursShifts.map((shift, idx) => (
                <div
                  key={idx}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold text-foreground font-display tracking-wide">
                      {shift.doctor}
                    </h4>
                    <p className="text-xs text-foreground-muted font-medium">
                      Action: <span className="text-primary font-semibold uppercase tracking-wider text-[10px] font-display bg-primary/5 border border-primary/25 px-1.5 py-0.5 rounded">{shift.action}</span> for {shift.departments.join(", ")}
                    </p>
                    {shift.notes && (
                      <p className="text-xs text-foreground-muted/70 italic">
                        Note: {shift.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {shift.shiftTime && (
                      <span className="px-3 py-1 rounded-lg bg-background/50 border border-border-subtle text-xs text-foreground font-bold font-display tabular-nums">
                        {shift.shiftTime}
                      </span>
                    )}
                    {shift.pagerCode && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated border border-border-subtle text-foreground text-xs font-bold font-display">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_currentColor] animate-pulse" />
                        {shift.pagerCode}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ward Cover & Night from Master Roster */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-3 font-display">
          <span className="w-8 h-8 rounded-lg bg-special/10 border border-special/20 flex items-center justify-center text-sm">🌙</span>
          Standby Cover & Night Duty (Master Roster)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Ward Cover Panel */}
          {dayRoster.master.wardCover.length > 0 && (
            <div className="rounded-2xl border border-border/80 bg-surface/40 p-5 space-y-4 shadow-md">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground-muted font-display border-b border-border-subtle pb-2">
                Ward Standby Cover
              </h3>
              <div className="space-y-3">
                {dayRoster.master.wardCover.map((wc, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3">
                    <span
                      className={`text-sm font-semibold font-display ${
                        wc.status === "tbc" ? "text-tbc italic" : "text-foreground"
                      }`}
                    >
                      {wc.status === "tbc" ? "To Be Confirmed" : wc.doctor}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-background/50 border border-border-subtle text-xs text-foreground-muted font-bold font-display tabular-nums">
                      {wc.shiftTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Night Shift Panel */}
          {dayRoster.master.nightShift.length > 0 && (
            <div className="rounded-2xl border border-border/80 bg-surface/40 p-5 space-y-4 shadow-md">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground-muted font-display border-b border-border-subtle pb-2">
                Active Night Shift
              </h3>
              <div className="space-y-3">
                {dayRoster.master.nightShift.map((ns, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold font-display text-foreground">
                      {ns.doctor}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-background/50 border border-border-subtle text-xs text-foreground-muted font-bold font-display tabular-nums">
                      {ns.shiftTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/**
 * Helper to match daily email department names to master roster department names
 */
function findDailyMatch(
  masterDept: string,
  dailyShifts: DailyShiftEntry[]
) {
  const aliases: Record<string, string[]> = {
    "General Medicine 1": ["Gen Med 1", "Gen Men 1"],
    "General Medicine 2": ["Gen Med 2", "Gen Men 2"],
    "General Medicine 3": ["Gen Med 3", "Gen Men 3"],
    "Geriatrics 1": ["Geris 1"],
    "Geriatrics 2": ["Geris 2"],
    "Colorectal Surgery Registrar": ["Colorectal"],
    "Upper GI Surgery": ["Upper GI"],
    "Urology/Vascular": ["Vascular/Urology", "Vascular"],
    "General Surgical Registrar": ["Gen Surg Registrar", "Gen Surg"],
    "General Surgery Intern": ["Gen Surg Intern"],
    "Respiratory": ["Respiratory"],
    "Palliative Care Intern": ["Palliative"],
  };

  const possibleNames = [masterDept, ...(aliases[masterDept] || [])];

  for (const ds of dailyShifts) {
    for (const dept of ds.departments) {
      for (const name of possibleNames) {
        if (
          dept.toLowerCase().includes(name.toLowerCase()) ||
          name.toLowerCase().includes(dept.toLowerCase())
        ) {
          return ds;
        }
      }
    }
  }
  return null;
}
