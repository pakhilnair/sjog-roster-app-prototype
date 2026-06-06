"use client";

import { use } from "react";
import Link from "next/link";
import { rosterData } from "@/data/rosterData";
import {
  formatDateLong,
  getRosterForDate,
  getAdjacentDates,
  categoryColors,
  departmentGroups,
  isWeekend,
} from "@/lib/rosterUtils";
import { ShiftBadge, CategoryBadge, ChangeBadge } from "@/components/ShiftBadge";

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
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-foreground">No data available</h1>
        <p className="text-foreground-muted mt-2">
          No roster data found for {date}
        </p>
        <Link href="/" className="text-primary hover:underline mt-4 inline-block">
          ← Back to weekly view
        </Link>
      </div>
    );
  }

  // Build the daily email change map (what departments were mentioned in daily email)
  const dailyChanges = new Map<
    string,
    { doctor: string; action: string; notes?: string; pagerCode?: string }
  >();
  if (dayRoster.dailyUpdate) {
    for (const ds of dayRoster.dailyUpdate.dayShifts) {
      for (const dept of ds.departments) {
        dailyChanges.set(dept, {
          doctor: ds.doctor,
          action: ds.action,
          notes: ds.notes,
          pagerCode: ds.pagerCode,
        });
      }
    }
  }

  // Rapid response from daily email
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-in">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        {prev ? (
          <Link
            href={`/day/${prev}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground-muted 
                       hover:text-foreground hover:bg-surface-elevated transition-all border border-transparent hover:border-border"
          >
            <span>←</span>
            <span className="hidden sm:inline">Previous Day</span>
          </Link>
        ) : (
          <div />
        )}

        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">
            {formatDateLong(date)}
          </h1>
          {weekend && (
            <span className="text-xs text-foreground-muted bg-surface-elevated px-2 py-0.5 rounded-md mt-1 inline-block">
              Weekend — Master Roster Only
            </span>
          )}
        </div>

        {next ? (
          <Link
            href={`/day/${next}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground-muted 
                       hover:text-foreground hover:bg-surface-elevated transition-all border border-transparent hover:border-border"
          >
            <span className="hidden sm:inline">Next Day</span>
            <span>→</span>
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* Status banner */}
      {dayRoster.dailyUpdate && (
        <div
          className={`rounded-xl border px-5 py-4 ${
            dayRoster.dailyUpdate.jmosDown > 0
              ? "bg-danger-bg border-danger/30"
              : "bg-success-bg border-success/30"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {dayRoster.dailyUpdate.jmosDown > 0 ? "⚠️" : "✅"}
            </span>
            <div>
              <p className="font-semibold text-foreground">
                {dayRoster.dailyUpdate.jmosDown > 0
                  ? `${dayRoster.dailyUpdate.jmosDown} JMO${
                      dayRoster.dailyUpdate.jmosDown > 1 ? "s" : ""
                    } down today`
                  : "Fully staffed today"}
              </p>
              <p className="text-xs text-foreground-muted mt-0.5">
                Daily email update received — changes from master roster shown
                below
              </p>
            </div>
          </div>
        </div>
      )}

      {!dayRoster.dailyUpdate && !weekend && (
        <div className="rounded-xl border border-border bg-surface px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <p className="font-semibold text-foreground">
                No daily update for this date
              </p>
              <p className="text-xs text-foreground-muted mt-0.5">
                Showing master roster assignments only
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Rapid Response */}
      <section>
        <h2 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider mb-3 flex items-center gap-2">
          <span>🚨</span> Rapid Medical Response
        </h2>
        <div className="rounded-xl border border-special-border bg-special-bg p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-special/20 flex items-center justify-center text-special text-lg">
                📟
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  {dailyRapidResponse?.doctor ||
                    dayRoster.master.rapidResponse?.doctor ||
                    "Not assigned"}
                </p>
                {dailyRapidResponse &&
                  dayRoster.master.rapidResponse &&
                  dailyRapidResponse.doctor !==
                    dayRoster.master.rapidResponse.doctor && (
                    <p className="text-xs text-foreground-muted">
                      <span className="line-through">
                        {dayRoster.master.rapidResponse.doctor}
                      </span>{" "}
                      <ChangeBadge type="changed" />
                    </p>
                  )}
                {dailyRapidResponse?.notes && (
                  <p className="text-xs text-foreground-muted italic">
                    {dailyRapidResponse.notes}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ShiftBadge
                time={dayRoster.master.rapidResponse?.shiftTime || "08:00–15:30"}
              />
              {dailyRapidResponse?.pagerCode && (
                <ShiftBadge pagerCode={dailyRapidResponse.pagerCode} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Daytime Shifts by Category */}
      <section>
        <h2 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider mb-3 flex items-center gap-2">
          <span>☀️</span> Daytime Roster
        </h2>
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
                className="rounded-xl border border-border bg-surface overflow-hidden"
              >
                <div
                  className={`px-4 py-2 border-b border-border flex items-center gap-2 ${colors.bg}`}
                >
                  <span className={`w-2 h-2 rounded-full ${colors.dot}`} />
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider ${colors.text}`}
                  >
                    {group.label}
                  </span>
                </div>
                <div className="divide-y divide-border-subtle">
                  {groupShifts.map((shift) => {
                    // Check daily email for this department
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
                        className={`px-4 py-3 flex items-center justify-between gap-3 ${
                          hasChange ? "bg-changed-bg" : ""
                        } ${isTbc ? "bg-tbc-bg" : ""}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            {shift.department}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            {hasChange ? (
                              <>
                                <span className="text-xs text-foreground-muted line-through">
                                  {shift.doctor}
                                </span>
                                <span className="text-xs text-foreground-muted">→</span>
                                <span className="text-sm font-semibold text-changed">
                                  {dailyEntry.doctor}
                                </span>
                                <ChangeBadge type="changed" />
                              </>
                            ) : dailyEntry ? (
                              <span className="text-sm font-medium text-foreground">
                                {dailyEntry.doctor}
                                {dailyEntry.action !== "cover" && (
                                  <span className="text-xs text-foreground-muted ml-1">
                                    ({dailyEntry.action})
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span
                                className={`text-sm font-medium ${
                                  isTbc ? "text-tbc italic" : "text-foreground"
                                }`}
                              >
                                {isTbc ? "To Be Confirmed" : shift.doctor}
                              </span>
                            )}
                          </div>
                          {dailyEntry?.notes && (
                            <p className="text-xs text-foreground-muted italic mt-0.5">
                              {dailyEntry.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <ShiftBadge time={shift.shiftTime} variant="compact" />
                          {shift.halfDay && (
                            <span className="text-[10px] text-foreground-muted bg-surface-elevated px-1.5 py-0.5 rounded">
                              Half day {shift.halfDay}
                            </span>
                          )}
                          {dailyEntry?.pagerCode && (
                            <ShiftBadge pagerCode={dailyEntry.pagerCode} variant="compact" />
                          )}
                          {isTbc && <ShiftBadge status="tbc" />}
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
      {dayRoster.dailyUpdate &&
        dayRoster.dailyUpdate.afterhoursShifts.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>🌆</span> Afterhours Cover (from Daily Email)
            </h2>
            <div className="rounded-xl border border-border bg-surface overflow-hidden">
              <div className="divide-y divide-border-subtle">
                {dayRoster.dailyUpdate.afterhoursShifts.map((shift, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {shift.doctor}
                      </p>
                      <p className="text-xs text-foreground-muted mt-0.5">
                        {shift.action} {shift.departments.join(", ")}
                      </p>
                      {shift.notes && (
                        <p className="text-xs text-foreground-muted/70 italic mt-0.5">
                          {shift.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {shift.shiftTime && (
                        <ShiftBadge time={shift.shiftTime} variant="compact" />
                      )}
                      {shift.pagerCode && (
                        <ShiftBadge pagerCode={shift.pagerCode} variant="compact" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

      {/* Ward Cover & Night from Master */}
      <section>
        <h2 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider mb-3 flex items-center gap-2">
          <span>🌙</span> Ward Cover & Night Shifts (Master Roster)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Ward Cover */}
          {dayRoster.master.wardCover.length > 0 && (
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                Ward Cover
              </h3>
              {dayRoster.master.wardCover.map((wc, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span
                    className={`text-sm font-medium ${
                      wc.status === "tbc" ? "text-tbc italic" : "text-foreground"
                    }`}
                  >
                    {wc.status === "tbc" ? "TBC" : wc.doctor}
                  </span>
                  <ShiftBadge time={wc.shiftTime} variant="compact" />
                </div>
              ))}
            </div>
          )}

          {/* Night Shift */}
          {dayRoster.master.nightShift.length > 0 && (
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                Night Shift
              </h3>
              {dayRoster.master.nightShift.map((ns, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {ns.doctor}
                  </span>
                  <ShiftBadge time={ns.shiftTime} variant="compact" />
                </div>
              ))}
            </div>
          )}

          {/* ICU Registrar */}
          {dayRoster.master.icuRegistrar && (
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                ICU Registrar (SafeNet)
              </h3>
              <div className="flex items-center justify-between">
                <span
                  className={`text-sm font-medium ${
                    dayRoster.master.icuRegistrar.status === "tbc"
                      ? "text-tbc italic"
                      : "text-foreground"
                  }`}
                >
                  {dayRoster.master.icuRegistrar.status === "tbc"
                    ? "TBC"
                    : dayRoster.master.icuRegistrar.doctor}
                </span>
                <ShiftBadge
                  time={dayRoster.master.icuRegistrar.shiftTime}
                  variant="compact"
                />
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
  dailyShifts: { doctor: string; action: string; departments: string[]; pagerCode?: string; notes?: string }[]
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
