"use client";

import { DayRoster } from "@/data/rosterData";
import {
  categoryColors,
  departmentGroups,
  getDayShort,
  getDayNumber,
  isWeekend,
} from "@/lib/rosterUtils";
import Link from "next/link";
import { Fragment } from "react";

interface RosterGridProps {
  weekData: DayRoster[];
  dates: string[];
  selectedCategory: string;
}

export function RosterGrid({ weekData, dates, selectedCategory }: RosterGridProps) {
  const getShiftForDeptAndDate = (department: string, date: string) => {
    const dayRoster = weekData.find((d) => d.date === date);
    if (!dayRoster) return null;

    const masterShift = dayRoster.master.daytimeShifts.find(
      (s) => s.department === department
    );

    // Check if daily email has changes for this department
    let dailyOverride: string | null = null;
    let dailyAction: string | null = null;
    let dailyNotes: string | null = null;
    if (dayRoster.dailyUpdate) {
      for (const ds of dayRoster.dailyUpdate.dayShifts) {
        // Match department names flexibly
        const deptNormalized = department.toLowerCase().replace(/[\/\s]+/g, " ");
        for (const dsDept of ds.departments) {
          const dsDeptNormalized = dsDept.toLowerCase().replace(/[\/\s]+/g, " ");
          if (
            deptNormalized.includes(dsDeptNormalized) ||
            dsDeptNormalized.includes(deptNormalized) ||
            // Handle abbreviated names from daily emails
            (dsDept.includes("Gen Med 1") && department === "General Medicine 1") ||
            (dsDept.includes("Gen Med 2") && department === "General Medicine 2") ||
            (dsDept.includes("Gen Med 3") && department === "General Medicine 3") ||
            (dsDept.includes("Geris 1") && department === "Geriatrics 1") ||
            (dsDept.includes("Geris 2") && department === "Geriatrics 2") ||
            (dsDept.includes("Gen Surg") && department.includes("General Surg")) ||
            (dsDept.includes("Colorectal") && department.includes("Colorectal")) ||
            (dsDept.includes("Upper GI") && department.includes("Upper GI")) ||
            (dsDept.includes("Vascular") && department.includes("Vascular")) ||
            (dsDept.includes("Respiratory") && department === "Respiratory")
          ) {
            dailyOverride = ds.doctor;
            dailyAction = ds.action;
            dailyNotes = ds.notes || null;
          }
        }
      }
    }

    return { masterShift, dailyOverride, dailyAction, dailyNotes };
  };

  const filteredGroups = departmentGroups.filter(
    (g) => selectedCategory === "all" || g.category === selectedCategory
  );

  return (
    <div className="animate-fade-in">
      <div className="overflow-x-auto rounded-2xl border border-border/80 bg-surface/40 shadow-xl backdrop-blur-xl">
        <table className="w-full border-collapse min-w-[750px] md:min-w-[850px]">
          <thead>
            <tr>
              <th className="relative sticky left-0 z-20 bg-surface px-2.5 md:px-6 py-3 md:py-4 text-left text-xs md:text-sm font-extrabold text-foreground-muted uppercase tracking-wider border-b border-r border-border w-[90px] md:w-[220px] font-display after:absolute after:top-0 after:right-[-8px] after:bottom-0 after:w-2 after:bg-gradient-to-r after:from-black/[0.03] dark:after:from-black/15 after:to-transparent after:pointer-events-none">
                Dept<span className="hidden md:inline">artment</span>
              </th>
              <th className="bg-surface px-1.5 md:px-3 py-3 md:py-4 text-center text-xs md:text-sm font-extrabold text-foreground-muted uppercase tracking-wider border-b border-border/80 w-[60px] md:w-[90px] font-display">
                Hours
              </th>
              {dates.map((date) => {
                const weekend = isWeekend(date);
                return (
                  <th
                    key={date}
                    className={`px-2 md:px-4 py-3 md:py-4 text-center border-b border-border/80 min-w-[95px] md:min-w-[140px] transition-colors
                      ${
                        weekend
                          ? "bg-surface-elevated/40 text-foreground-dim"
                          : "bg-surface-elevated/80"
                      }`}
                  >
                    <Link
                      href={`/day/${date}`}
                      className="group flex flex-col items-center hover:scale-105 transition-transform duration-200 cursor-pointer"
                    >
                      <span className={`text-[10px] md:text-[11px] font-extrabold uppercase tracking-widest font-display ${weekend ? "text-foreground-muted/50" : "text-foreground-muted"}`}>
                        {getDayShort(date)}
                      </span>
                      <span className={`text-lg md:text-2xl font-extrabold tracking-tight mt-0.5 font-display ${weekend ? "text-foreground-muted/60" : "text-foreground"}`}>
                        {getDayNumber(date)}
                      </span>
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filteredGroups.map((group) => (
              <Fragment key={group.category}>
                {/* Category Group Header Row */}
                <tr>
                  <td
                    colSpan={dates.length + 2}
                    className="px-3.5 md:px-6 py-2.5 md:py-3 border-b border-border-subtle bg-surface-elevated/20"
                  >
                    <div className="sticky left-0 flex items-center gap-2 w-max">
                      <span className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${categoryColors[group.category].dot} shadow-[0_0_8px_currentColor]`} />
                      <span className={`text-[11px] md:text-xs font-extrabold uppercase tracking-wider font-display ${categoryColors[group.category].text}`}>
                        {group.label}
                      </span>
                    </div>
                  </td>
                </tr>

                {/* Department Row Assignments */}
                {group.departments.map((dept) => (
                  <tr
                    key={dept}
                    className="group/row hover:bg-surface-hover/20 transition-colors duration-150 border-b border-border-subtle last:border-0"
                  >
                    {/* Fixed Left Department Name column */}
                    <td className="relative sticky left-0 z-10 bg-surface group-hover/row:bg-surface-hover transition-colors px-2.5 md:px-6 py-2.5 md:py-3.5 text-xs md:text-sm font-semibold text-foreground font-display whitespace-normal break-words w-[90px] md:w-[220px] border-r border-border after:absolute after:top-0 after:right-[-8px] after:bottom-0 after:w-2 after:bg-gradient-to-r after:from-black/[0.03] dark:after:from-black/15 after:to-transparent after:pointer-events-none" title={dept}>
                      {dept}
                    </td>
                    {/* Hours column */}
                    <td className="px-1.5 md:px-3 py-2.5 md:py-3.5 text-center text-[10px] md:text-xs font-bold tabular-nums text-foreground-muted/80 whitespace-normal w-[60px] md:w-[90px] bg-surface/20">
                      {weekData[0]?.master.daytimeShifts.find(
                        (s) => s.department === dept
                      )?.shiftTime || "—"}
                    </td>
                    {/* Date columns */}
                    {dates.map((date) => {
                      const result = getShiftForDeptAndDate(dept, date);
                      const weekend = isWeekend(date);

                      if (!result || (!result.masterShift && !result.dailyOverride)) {
                        return (
                          <td
                            key={date}
                            className={`px-2 md:px-4 py-2.5 md:py-3.5 text-center text-[10px] md:text-xs text-foreground-dim/40 ${
                              weekend ? "bg-surface-elevated/10" : ""
                            }`}
                          >
                            —
                          </td>
                        );
                      }

                      const { masterShift, dailyOverride, dailyAction, dailyNotes } = result;
                      const isTbc = masterShift?.status === "tbc";
                      const hasChange =
                        dailyOverride &&
                        masterShift &&
                        dailyOverride !== masterShift.doctor;
                      const displayDoctor =
                        dailyOverride || masterShift?.doctor || "";

                      return (
                        <td
                          key={date}
                          className={`
                            px-2 md:px-4 py-2 md:py-3 text-center relative transition-all duration-200
                            ${weekend ? "bg-surface-elevated/10" : ""}
                            ${hasChange ? "bg-changed-bg/40 border-y border-changed-border/20 glow-card-changed" : ""}
                            ${isTbc && !dailyOverride ? "bg-tbc-bg/40 border-y border-tbc-border/20" : ""}
                          `}
                        >
                          <div className="flex flex-col items-center justify-center min-h-[42px] gap-0.5">
                            {hasChange && (
                              <span className="text-[10px] md:text-[11px] font-medium text-foreground-muted/40 line-through">
                                {masterShift.doctor}
                              </span>
                            )}
                            <span
                              className={`text-xs md:text-sm font-bold font-display leading-tight tracking-wide ${
                                isTbc && !dailyOverride
                                  ? "text-tbc italic"
                                  : hasChange
                                  ? "text-changed"
                                  : "text-foreground"
                              }`}
                            >
                              {isTbc && !dailyOverride ? "TBC" : displayDoctor}
                            </span>
                            {dailyAction && dailyAction !== "cover" && (
                              <span className="text-[9px] font-extrabold text-foreground-muted uppercase tracking-wider font-display">
                                {dailyAction}
                              </span>
                            )}
                            {dailyNotes && (
                              <span className="text-[9px] font-semibold text-foreground-muted/50 italic leading-none max-w-[120px] truncate" title={dailyNotes}>
                                {dailyNotes}
                              </span>
                            )}
                            {hasChange && (
                              <div className="absolute top-1 right-1">
                                <span className="block w-1.5 h-1.5 rounded-full bg-changed shadow-[0_0_6px_#fbbf24] animate-pulse" />
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
