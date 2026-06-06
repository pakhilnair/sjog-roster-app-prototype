"use client";

import { DayRoster } from "@/data/rosterData";
import {
  categoryColors,
  departmentGroups,
  getDayShort,
  getDayNumber,
  isWeekend,
  formatDate,
} from "@/lib/rosterUtils";
import Link from "next/link";

interface RosterGridProps {
  weekData: DayRoster[];
  dates: string[];
}

export function RosterGrid({ weekData, dates }: RosterGridProps) {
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

  return (
    <div className="animate-fade-in">
      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full border-collapse min-w-[800px]">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-surface-elevated px-4 py-3 text-left text-xs font-semibold text-foreground-muted uppercase tracking-wider border-b border-border w-[200px]">
                Department
              </th>
              <th className="bg-surface-elevated px-2 py-3 text-center text-xs font-semibold text-foreground-muted uppercase tracking-wider border-b border-border w-[80px]">
                Hours
              </th>
              {dates.map((date) => {
                const weekend = isWeekend(date);
                return (
                  <th
                    key={date}
                    className={`px-3 py-3 text-center border-b border-border min-w-[130px] ${
                      weekend ? "bg-surface-elevated/50" : "bg-surface-elevated"
                    }`}
                  >
                    <Link
                      href={`/day/${date}`}
                      className="group flex flex-col items-center hover:opacity-80 transition-opacity"
                    >
                      <span className={`text-[10px] font-semibold uppercase tracking-widest ${weekend ? "text-foreground-muted/60" : "text-foreground-muted"}`}>
                        {getDayShort(date)}
                      </span>
                      <span className={`text-lg font-bold mt-0.5 ${weekend ? "text-foreground-muted/50" : "text-foreground"}`}>
                        {getDayNumber(date)}
                      </span>
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {departmentGroups.map((group) => (
              <>
                {/* Category header row */}
                <tr key={`header-${group.category}`}>
                  <td
                    colSpan={dates.length + 2}
                    className="px-4 py-2 border-b border-border"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          categoryColors[group.category].dot
                        }`}
                      />
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          categoryColors[group.category].text
                        }`}
                      >
                        {group.label}
                      </span>
                    </div>
                  </td>
                </tr>

                {/* Department rows */}
                {group.departments.map((dept) => (
                  <tr
                    key={dept}
                    className="group/row hover:bg-surface-elevated/30 transition-colors"
                  >
                    <td className="sticky left-0 z-10 bg-surface group-hover/row:bg-surface-elevated/30 transition-colors px-4 py-2.5 text-sm font-medium text-foreground border-b border-border-subtle whitespace-nowrap">
                      {dept}
                    </td>
                    <td className="px-2 py-2.5 text-center text-[11px] tabular-nums text-foreground-muted border-b border-border-subtle whitespace-nowrap">
                      {weekData[0]?.master.daytimeShifts.find(
                        (s) => s.department === dept
                      )?.shiftTime || ""}
                    </td>
                    {dates.map((date) => {
                      const result = getShiftForDeptAndDate(dept, date);
                      const weekend = isWeekend(date);

                      if (!result || (!result.masterShift && !result.dailyOverride)) {
                        return (
                          <td
                            key={date}
                            className={`px-3 py-2.5 text-center text-xs text-foreground-muted/40 border-b border-border-subtle ${
                              weekend ? "bg-surface-elevated/20" : ""
                            }`}
                          >
                            {weekend ? "—" : "—"}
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
                            px-3 py-2.5 text-center border-b border-border-subtle relative
                            ${weekend ? "bg-surface-elevated/20" : ""}
                            ${hasChange ? "bg-changed-bg" : ""}
                            ${isTbc && !dailyOverride ? "bg-tbc-bg" : ""}
                          `}
                        >
                          <div className="flex flex-col items-center gap-0.5">
                            {hasChange && (
                              <span className="text-[10px] text-foreground-muted/50 line-through">
                                {masterShift.doctor}
                              </span>
                            )}
                            <span
                              className={`text-sm font-medium leading-tight ${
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
                              <span className="text-[9px] text-foreground-muted uppercase tracking-wider">
                                {dailyAction}
                              </span>
                            )}
                            {dailyNotes && (
                              <span className="text-[9px] text-foreground-muted/70 italic">
                                {dailyNotes}
                              </span>
                            )}
                            {hasChange && (
                              <div className="absolute top-1 right-1">
                                <span className="block w-1.5 h-1.5 rounded-full bg-changed" />
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
